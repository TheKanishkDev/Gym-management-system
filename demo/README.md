# Neeraj Fitness demo video

`neeraj-fitness-demo.mp4` is a silent, 145-second 1080p walkthrough captured from the running Next.js prototype. It presents the public gym website, then demonstrates owner, reception, trainer, and member workflows in the actual interface.

## Record again

Prerequisites on Windows:

- Node.js 24 or newer
- The frontend dependencies already installed in `frontend/`
- VLC Media Player installed at `C:\Program Files\VideoLAN\VLC\vlc.exe`
- The frontend running at `http://localhost:3000`

From the repository root, run:

```powershell
.
demo\record-demo.ps1
```

The recorder opens a dedicated kiosk browser with an isolated temporary profile, populates local prototype data through the UI, and captures the desktop to H.264 MP4 using VLC. It does not use the backend or perform real authentication, payments, or gym operations. No microphone or system audio is recorded. The generated browser profile is separate from your everyday browser profile; it can be removed from `%TEMP%` after the recording if desired.

Set a different local frontend URL or capture length when needed:

```powershell
.\demo\record-demo.ps1 -BaseUrl http://localhost:3000 -DurationSeconds 145
```

`record-demo.mjs` contains the browser interaction sequence, while `record-demo.ps1` launches VLC and orchestrates the capture. The captured output is written here as `neeraj-fitness-demo.mp4`.
