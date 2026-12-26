const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' }, maxHttpBufferSize: 1e5 });
app.use(express.static(__dirname));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'Neon_District_Online.html')));
const rooms = new Map();
const makeCode = () => { const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c=Array.from({length:5},()=>chars[Math.random()*chars.length|0]).join(''); } while(rooms.has(c)); return c; };
function roomData(code){const r=rooms.get(code);return {code,host:r.host,players:[...r.players].map(([id,p])=>({id,host:id===r.host,name:p.name}))};}
function leave(socket){const code=socket.data.room;if(!code)return;const r=rooms.get(code);socket.leave(code);socket.data.room=null;if(!r)return;r.players.delete(socket.id);if(!r.players.size){rooms.delete(code);return;}if(r.host===socket.id)r.host=r.players.keys().next().value;io.to(code).emit('player:left',{id:socket.id});io.to(code).emit('room:update',roomData(code));}
io.on('connection',socket=>{
 socket.on('room:create',(data,cb)=>{leave(socket);const code=makeCode();const r={host:socket.id,players:new Map([[socket.id,{name:'Host',state:{x:0,y:0,z:22,yaw:0,pitch:0}}]]),started:false};rooms.set(code,r);socket.join(code);socket.data.room=code;cb?.({ok:true,...roomData(code)});});
 socket.on('room:join',({code}={},cb)=>{code=String(code||'').toUpperCase();const r=rooms.get(code);if(!r)return cb?.({ok:false,error:'Room not found. Check the invite code.'});if(r.started)return cb?.({ok:false,error:'This match has already started.'});if(r.players.size>=4)return cb?.({ok:false,error:'Room is full (4/4).'});leave(socket);r.players.set(socket.id,{name:'Player',state:{x:0,y:0,z:22,yaw:0,pitch:0}});socket.join(code);socket.data.room=code;cb?.({ok:true,...roomData(code)});io.to(code).emit('room:update',roomData(code));io.to(code).emit('player:joined',{id:socket.id,count:r.players.size});});
 socket.on('room:leave',()=>leave(socket));
 socket.on('room:start',(data,cb)=>{const code=socket.data.room,r=rooms.get(code);if(!r||r.host!==socket.id)return cb?.({ok:false,error:'Only the room host can start.'});if(r.players.size<2)return cb?.({ok:false,error:'Invite at least one friend before starting.'});r.started=true;io.to(code).emit('room:started');cb?.({ok:true});});
 socket.on('player:move',state=>{const code=socket.data.room,r=rooms.get(code);if(!r||!r.started||!state)return;const clean={x:Number(state.x)||0,y:Number(state.y)||0,z:Number(state.z)||0,yaw:Number(state.yaw)||0,pitch:Number(state.pitch)||0};for(const k of Object.keys(clean))clean[k]=Math.max(-1000,Math.min(1000,clean[k]));r.players.get(socket.id).state=clean;socket.to(code).emit('state:players',[...r.players].map(([id,p])=>({id,...p.state})));});
 socket.on('disconnect',()=>leave(socket));
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Neon District Online server listening on http://localhost:${port}`));
