# Skill #01: Gestión Multi-Cuenta en Git/GitHub y Entorno Portátil (Windows)

## Objetivo
Aislar la identidad profesional/académica del proyecto respecto a cuentas personales en un mismo equipo Windows, y permitir trabajar de forma segura desde un disco duro externo en aulas compartidas sin dejar rastros ni comprometer credenciales.

## Regla de Seguridad (OWASP / Gestión de Secretos)
- **NUNCA** subas claves privadas (`id_ed25519*`), contraseñas ni tokens al repositorio.
- Protege siempre tu clave privada portátil con una *passphrase* robusta.

## 1. Generación de clave SSH aislada (PowerShell)
```powershell
ssh-keygen -t ed25519 -C "tu-email-proyecto@ejemplo.com" -f "\$env:USERPROFILE\.ssh\id_ed25519_proyecto"
Get-Content "\$env:USERPROFILE\.ssh\id_ed25519_proyecto.pub" | Set-Clipboard
```
Añadir la clave pública en **GitHub > Settings > SSH and GPG keys**.

## 2. Alias en `~/.ssh/config` (¡Cuidado con la extensión .txt en Windows!)
En Windows, el Bloc de notas suele añadir `.txt` oculto. Crea el archivo desde PowerShell para garantizar que no tenga extensión:
```powershell
@"
Host github-proyecto
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_proyecto
    IdentitiesOnly yes
"@ | Set-Content -Path "\$env:USERPROFILE\.ssh\config" -Encoding UTF8
```
Verifica la conexión con: `ssh -T git@github-proyecto`

## 3. Identidad condicional por carpeta (`includeIf`) y repositorio portátil
```powershell
@"
[user]
    name = Tu Alias Profesional
    email = tu-email-proyecto@ejemplo.com
"@ | Set-Content -Path "\$env:USERPROFILE\.gitconfig-proyecto" -Encoding UTF8

git config --global "includeIf.gitdir:D:/RUTA_PROYECTO/.path" "~/.gitconfig-proyecto"
```
Dentro del repositorio clonado, fija también la configuración local para que viaje con el disco duro externo:
```powershell
git config --local user.name "Tu Alias Profesional"
git config --local user.email "tu-email-proyecto@ejemplo.com"
```

## 4. Protocolo en ordenadores compartidos (Modo Zero-Trace)
Al conectar el disco portátil en un PC del centro de formación (ej. unidad `E:`), carga la clave únicamente en la memoria RAM de la sesión actual usando **Git Bash**:
```bash
eval \$(ssh-agent -s)
ssh-add /e/.ssh_portable/id_ed25519_proyecto
```
Al cerrar la terminal o apagar el equipo, la clave desaparece de la memoria del ordenador sin dejar rastro.
