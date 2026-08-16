# Assistly — Windows and VS Code Setup

## Permanent working rule

- Use one project folder only: `D:\Assistly`.
- Extract every approved update directly into that folder.
- Do not create folders such as `Assistly-new`, `Assistly-final`, `Assistly-v2` or nested `D:\Assistly\Assistly`.
- Use Git commits and tags for rollback instead of copying the whole project.
- Complete and approve one master-specification stage before starting the next.

## Requirements

- Windows 10 or 11
- Visual Studio Code
- Node.js 22 LTS or newer
- Git for Windows
- PowerShell terminal inside VS Code

## First installation

Open `D:\Assistly` in VS Code. Open **Terminal → New Terminal** and confirm the prompt begins with:

```powershell
PS D:\Assistly>
```

Run:

```powershell
$Zip = "$env:USERPROFILE\Downloads\Assistly-Stage-1.zip"
Expand-Archive -LiteralPath $Zip -DestinationPath "D:\Assistly" -Force
Set-Location "D:\Assistly"
```

Install packages:

```powershell
npm install
```

Create the Stage 1 rollback point:

```powershell
git init
git add .
git commit -m "Assistly Stage 1 approved baseline"
git tag stage-1-approved
```

If Git asks for your identity, run these once, replacing the values with your own:

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Then repeat the `git commit` and `git tag` commands.

## Run Assistly locally

Use the VS Code PowerShell terminal:

```powershell
Set-Location "D:\Assistly"
npm run dev:windows
```

Open the local address printed in the terminal, normally `http://localhost:5173`.

Keep that terminal running while viewing the site. Press `Ctrl+C` to stop it.

## Install the Stage 2 update in the same folder

First stop the development server with `Ctrl+C`. Save the working Stage 1 rollback point:

```powershell
Set-Location "D:\Assistly"
git add .
git commit -m "Assistly Stage 1 working baseline"
git tag stage-1-working
```

If Git reports that there is nothing to commit or that the tag already exists, continue. Extract Stage 2 directly into the same folder:

```powershell
$Zip = "$env:USERPROFILE\Downloads\Assistly-Stage-2.zip"
Expand-Archive -LiteralPath $Zip -DestinationPath "D:\Assistly" -Force
Set-Location "D:\Assistly"
npm install
npm run dev:windows
```

Do not create a second or nested Assistly folder.

## Optional: connect live Stage 2 accounts

Assistly stays in clearly labelled demo mode until Supabase is configured. After creating the project and running `supabase\migrations\001_stage2_accounts.sql`, create the local environment file:

```powershell
Copy-Item ".env.example" ".env.local"
code ".env.local"
```

Add only the public project URL and publishable/anon key. Never add a service-role key. Restart the local server after saving the file. Full setup and verification steps are in `docs\STAGE_2_AUTH_DATABASE.md`.

## Install the Stage 3 update in the same folder

Stop the server with `Ctrl+C`, then preserve the last working stage:

```powershell
Set-Location "D:\Assistly"
git add .
git commit -m "Assistly Stage 2 working baseline"
git tag stage-2-working
```

If Git reports nothing to commit or the tag already exists, continue. Extract the Stage 3 archive directly into the same folder:

```powershell
$Zip = "$env:USERPROFILE\Downloads\Assistly-Stage-3.zip"
Expand-Archive -LiteralPath $Zip -DestinationPath "D:\Assistly" -Force
Set-Location "D:\Assistly"
npm install
npm run lint:windows
npm run build:vercel
npm run test:windows
npm run dev:windows
```

Stage 3 checkout is intentionally mock-only and needs no payment credentials. To prepare the Supabase data layer, apply `supabase\migrations\002_stage3_billing_entitlements.sql` after the Stage 2 migration. Do not add a payment secret or claim paid access until a provider adapter and signed webhook have been implemented and tested.

## Test before approving a stage

Stop the local server, then run:

```powershell
npm run lint:windows
npm run test:windows
```

Both commands must pass before creating the next stage tag.

## Save an approved future stage

After Stage 3 is tested and approved:

```powershell
git add .
git commit -m "Assistly Stage 3 approved"
git tag stage-3-approved
```

Repeat the same pattern for later stages.

## See available rollback points

```powershell
git tag --list
git log --oneline --decorate -10
```

Do not run destructive rollback commands unless the exact target stage has been confirmed.
