NEON DISTRICT ONLINE - CO-OP ROOM PROTOTYPE

Files:
- Neon_District_Online.html : updated game client
- server.js                : Node.js + Socket.IO room server
- package.json             : dependencies and start script

Run locally:
1. Install Node.js 18 or newer.
2. Put all three files in the same folder.
3. Open a terminal in that folder and run: npm install
4. Run: npm start
5. Open http://localhost:3000 in a browser (or http://localhost:3000/Neon_District_Online.html).
6. One player clicks CREATE ROOM and shares the 5-character code.
7. Friends open the same server URL, enter the code and click JOIN.
8. The host clicks START CO-OP after at least two players have joined.

For friends outside your local network, deploy this folder to a public Node.js host
that supports persistent WebSocket connections, then share that public URL.

CURRENT IMPLEMENTATION SCOPE:
This is the first networking milestone: 4-player invite rooms, room capacity checks,
host start, player position/rotation snapshots, and remote 3D operator avatars.
The original game's enemy AI, damage, weapons, wave progression, pickups, and upgrades
are NOT yet authoritative/shared across players. Each browser still simulates its own
combat world. Do not treat this milestone as a finished synchronized co-op game.
The next development step is server-authoritative shared enemy/combat state and
team-wide wave/progression synchronization.
