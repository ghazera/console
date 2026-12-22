use windows_sys::Win32::{
    Foundation::{CloseHandle, ERROR_NO_MORE_FILES, GetLastError, INVALID_HANDLE_VALUE},
    System::Diagnostics::ToolHelp::*,
};

pub fn running(name: &str) -> Result<bool, String> {
    let error = "Impossible de vérifier les processus Windows.";
    // Registry PIDs may be stale while Steam updates or is closing.
    unsafe {
        let handle = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if handle == INVALID_HANDLE_VALUE {
            return Err(error.into());
        }
        let mut item: PROCESSENTRY32W = std::mem::zeroed();
        item.dwSize = std::mem::size_of_val(&item) as u32;
        let mut ok = Process32FirstW(handle, &mut item);
        while ok != 0 {
            let end = item
                .szExeFile
                .iter()
                .position(|v| *v == 0)
                .unwrap_or(item.szExeFile.len());
            if String::from_utf16_lossy(&item.szExeFile[..end]).eq_ignore_ascii_case(name) {
                CloseHandle(handle);
                return Ok(true);
            }
            ok = Process32NextW(handle, &mut item);
        }
        let last = GetLastError();
        CloseHandle(handle);
        if last != ERROR_NO_MORE_FILES {
            return Err(error.into());
        }
    }
    Ok(false)
}
