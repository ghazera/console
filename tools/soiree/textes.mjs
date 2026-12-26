// Les répliques à faire lire : node tools/soiree/textes.mjs > repliques.json
import { repliques } from "../../src/soiree/textes.ts";
process.stdout.write(JSON.stringify(repliques(), null, 1));
