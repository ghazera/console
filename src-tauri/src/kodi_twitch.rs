// Kodi's local JSON-RPC server accepts multiple complete JSON objects per TCP connection.
use serde_json::{Value, json};
use std::{
    io::{BufReader, Write},
    net::{SocketAddr, TcpStream},
    time::{Duration, Instant},
};

fn request(
    stream: &mut BufReader<TcpStream>,
    id: u8,
    method: &str,
    params: Value,
) -> Result<Value, String> {
    let cmd = json!({"jsonrpc":"2.0","id":id,"method":method,"params":params});
    stream
        .get_mut()
        .write_all(cmd.to_string().as_bytes())
        .map_err(|e| e.to_string())?;
    let mut messages = serde_json::Deserializer::from_reader(stream).into_iter::<Value>();
    for item in (&mut messages).take(32) {
        let item = item.map_err(|e| format!("Réponse de Kodi illisible : {e}"))?;
        if item["id"] != id {
            continue;
        }
        if let Some(result) = item.get("result") {
            return Ok(result.clone());
        }
        return Err(item["error"]["message"]
            .as_str()
            .unwrap_or("Commande refusée par Kodi.")
            .into());
    }
    Err("Kodi ne répond pas à la demande.".into())
}
fn launch(stream: TcpStream) -> Result<(), String> {
    stream
        .set_read_timeout(Some(Duration::from_secs(3)))
        .and_then(|_| stream.set_write_timeout(Some(Duration::from_secs(3))))
        .map_err(|e| e.to_string())?;
    let mut stream = BufReader::new(stream);
    let details = request(
        &mut stream,
        1,
        "Addons.GetAddonDetails",
        json!({"addonid":"plugin.video.twitch","properties":["enabled"]}),
    )
    .map_err(|e| format!("Vérifiez que l’extension vidéo Twitch est installée dans Kodi. {e}"))?;
    if details["addon"]["enabled"] != true {
        return Err("Activez l’extension vidéo Twitch dans Kodi.".into());
    }
    request(
        &mut stream,
        2,
        "GUI.SetFullscreen",
        json!({"fullscreen":true}),
    )?;
    request(
        &mut stream,
        3,
        "GUI.ActivateWindow",
        json!({"window":"videos","parameters":["plugin://plugin.video.twitch/","return"]}),
    )?;
    Ok(())
}
pub fn open() -> Result<(), String> {
    let addr = SocketAddr::from(([127, 0, 0, 1], 9090));
    let deadline = Instant::now() + Duration::from_secs(8);
    loop {
        if let Ok(stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(350)) {
            return launch(stream);
        }
        if Instant::now() >= deadline {
            return Err("Dans Kodi, ouvrez Paramètres → Services → Contrôle et autorisez le contrôle par les applications de ce système (port local 9090).".into());
        }
        std::thread::sleep(Duration::from_millis(200));
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{net::TcpListener, thread};
    fn server(enabled: bool) -> (TcpStream, thread::JoinHandle<()>) {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let handler = thread::spawn(move || {
            let (mut socket, _) = listener.accept().unwrap();
            let read = socket.try_clone().unwrap();
            let mut messages =
                serde_json::Deserializer::from_reader(BufReader::new(read)).into_iter::<Value>();
            let query = messages.next().unwrap().unwrap();
            assert_eq!(query["method"], "Addons.GetAddonDetails");
            assert_eq!(query["params"]["addonid"], "plugin.video.twitch");
            socket
                .write_all(br#"{"jsonrpc":"2.0","method":"Other.Notification"}"#)
                .unwrap();
            socket
                .write_all(
                    json!({"id":1,"result":{"addon":{"enabled":enabled}}})
                        .to_string()
                        .as_bytes(),
                )
                .unwrap();
            if enabled {
                for (id, name) in [(2, "GUI.SetFullscreen"), (3, "GUI.ActivateWindow")] {
                    let call = messages.next().unwrap().unwrap();
                    assert_eq!(call["method"], name);
                    if id == 3 {
                        assert_eq!(
                            call["params"]["parameters"][0],
                            "plugin://plugin.video.twitch/"
                        );
                    }
                    socket
                        .write_all(json!({"id":id,"result":"OK"}).to_string().as_bytes())
                        .unwrap();
                }
            }
        });
        (TcpStream::connect(addr).unwrap(), handler)
    }
    #[test]
    fn opens_only_enabled_twitch_and_ignores_notifications() {
        for enabled in [false, true] {
            let (socket, handler) = server(enabled);
            assert_eq!(launch(socket).is_ok(), enabled);
            handler.join().unwrap();
        }
    }
}
