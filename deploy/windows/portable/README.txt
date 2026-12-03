=============================================
  HSI UTILITIES - SUPPORT TEAM GUIDE
=============================================

This folder must be located at:  C:\hsi-utilities\
(Do not put it in a folder whose name contains spaces or a ' character)

FILES
-----
  START-HSI.bat      Start the system. The browser opens automatically.
  STOP-HSI.bat       Stop the system.
  RESTART-HSI.bat    Stop + Start (use when the system hangs / after an update).
  STATUS-HSI.bat     Check whether the system is running + latest log lines.
  OPEN-FIREWALL.bat  ONCE ONLY, on first install (so other PCs can
                     access the system). Requires Administrator.

  hsi-utilities-backend.env   Database settings. DO NOT change without developer instruction.
  logs\backend.log            System log. Send this file to the developer if there is a problem.

DAILY USE
---------
1. Double-click START-HSI.bat
2. Wait until "SYSTEM READY" appears (30-60 seconds)
3. Press any key to close the black window.
   The system KEEPS running in the background after the window is closed.

URL for users:  http://<IP of this PC>:8081
(The IP is shown by START-HSI.bat and STATUS-HSI.bat)

IMPORTANT
---------
- If the PC restarts or the user logs off, the system stops.
  Click START-HSI.bat again.
- Do not run START-HSI.bat twice at the same time.

COMMON PROBLEMS
---------------
  "Backend did not start within 3 minutes"
      -> Usually cannot connect to the database. Check the network from this
         PC to the DB server, then run RESTART-HSI.bat. If it still fails,
         send logs\backend.log to the developer.

  Other PCs cannot open http://IP:8081 but this PC can
      -> Run OPEN-FIREWALL.bat (click Yes when prompted).

  "Port 8080/8081 is in use"
      -> Run STOP-HSI.bat first, then START-HSI.bat.
