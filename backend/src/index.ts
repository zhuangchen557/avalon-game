import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { Role, TASK_CONFIGS, ROLE_CONFIGS } from './types';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// 房间存储
const rooms: Map<string, any> = new Map();
const socketRooms: Map<string, string> = new Map();

// 生成房间ID
function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// 洗牌
function shuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return [...array];
}

// 获取任务配置
function getTaskConfig(playerCount: number, round: number) {
  const configs = TASK_CONFIGS[playerCount] || TASK_CONFIGS[7];
  return configs[round - 1] || { teamSize: 3, requiredFails: 1 };
}

// 更换队长
function rotateLeader(room: any) {
  const currentIndex = room.players.findIndex((p: any) => p.id === room.gameState.leaderId);
  const nextIndex = (currentIndex + 1) % room.players.length;
  room.gameState.leaderId = room.players[nextIndex]?.id;
}

// 基础路由
app.get('/', (_req: any, res: any) => {
  res.json({ 
    status: 'ok', 
    message: '阿瓦隆游戏服务器运行中',
    rules: {
      playerCount: '5-10人',
      victoryGood: '完成3次任务且保护梅林',
      victoryBad: '完成3次任务或刺杀梅林'
    }
  });
});

// WebSocket处理
io.on('connection', (socket: any) => {
  console.log('新连接:', socket.id);
  
  // 创建房间
  socket.on('room:create', ({ nickname, maxPlayers }: { nickname: string; maxPlayers?: number }) => {
    const roomId = generateRoomId();
    const playerId = uuidv4();
    
    const room = {
      id: roomId,
      maxPlayers: maxPlayers || 7,
      hostId: playerId,
      players: [{
        id: playerId,
        nickname,
        isReady: false,
        isHost: true
      }],
      status: 'waiting',
      createdAt: new Date()
    };
    
    rooms.set(roomId, room);
    socketRooms.set(socket.id, roomId);
    socket.join(roomId);
    
    socket.emit('room:created', { roomId, playerId });
    socket.emit('room:joined', room);
    
    console.log(`房间 ${roomId} 创建成功`);
  });
  
  // 加入房间
  socket.on('room:join', ({ roomId, nickname }: { roomId: string; nickname: string }) => {
    const room = rooms.get(roomId);
    
    if (!room) {
      socket.emit('error', '房间不存在');
      return;
    }
    
    if (room.players.length >= room.maxPlayers) {
      socket.emit('error', '房间已满');
      return;
    }
    
    if (room.status !== 'waiting') {
      socket.emit('error', '游戏已开始');
      return;
    }
    
    const playerId = uuidv4();
    const player = {
      id: playerId,
      nickname,
      isReady: false,
      isHost: false
    };
    
    room.players.push(player);
    socketRooms.set(socket.id, roomId);
    socket.join(roomId);
    
    socket.emit('room:joined', room);
    socket.to(roomId).emit('room:player_joined', player);
    
    console.log(`${nickname} 加入房间 ${roomId}`);
  });
  
  // 离开房间
  socket.on('room:leave', () => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    const playerIndex = room.players.findIndex((p: any) => p.id === socket.id);
    if (playerIndex !== -1) {
      const player = room.players[playerIndex];
      room.players.splice(playerIndex, 1);
      socket.to(roomId).emit('room:player_left', player.id);
    }
    
    socket.leave(roomId);
    socketRooms.delete(socket.id);
    
    if (room.players.length === 0) {
      rooms.delete(roomId);
    }
    
    console.log(`玩家离开房间 ${roomId}`);
  });
  
  // 准备状态
  socket.on('room:ready', (isReady: boolean) => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    const player = room.players.find((p: any) => p.id === socket.id);
    if (player) {
      player.isReady = isReady;
      io.to(roomId).emit('room:updated', room);
    }
  });
  
  // 开始游戏
  socket.on('room:start', () => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    if (!room.players.every((p: any) => p.isReady)) {
      socket.emit('error', '所有玩家都准备好才能开始');
      return;
    }
    
    if (room.players.length < 5) {
      socket.emit('error', '至少需要5名玩家');
      return;
    }
    
    room.status = 'playing';
    
    // 分配角色
    const playerCount = room.players.length;
    const roles = ROLE_CONFIGS[playerCount] || ROLE_CONFIGS[7];
    const shuffledRoles = shuffle(roles);
    const playerRoles: Map<string, Role> = new Map();
    
    room.players.forEach((player: any, index: number) => {
      playerRoles.set(player.id, shuffledRoles[index]);
    });
    
    // 发送角色信息
    room.players.forEach((player: any) => {
      const role = playerRoles.get(player.id);
      const sees: string[] = [];
      
      // 根据角色计算能看到的信息
      if (role === 'merlin') {
        // 梅林知道除了莫德雷德以外的所有坏人
        playerRoles.forEach((r: Role, pid: string) => {
          if (['morgana', 'assassin', 'oberon', 'servant'].includes(r)) {
            sees.push(pid);
          }
        });
      } else if (role === 'percival') {
        // 派西维尔知道梅林和莫甘娜，但不知道分别是谁
        playerRoles.forEach((r: Role, pid: string) => {
          if (['merlin', 'morgana'].includes(r)) {
            sees.push(pid);
          }
        });
      } else if (['morgana', 'assassin', 'servant'].includes(role || '')) {
        // 莫甘娜、刺客、爪牙能看到其他坏人
        playerRoles.forEach((r: Role, pid: string) => {
          if (['morgana', 'assassin', 'servant'].includes(r || '') && pid !== player.id) {
            sees.push(pid);
          }
        });
      } else if (role === 'mordred') {
        // 莫德雷德能看到其他坏人（除了奥伯伦）
        playerRoles.forEach((r: Role, pid: string) => {
          if (['morgana', 'assassin', 'servant'].includes(r || '')) {
            sees.push(pid);
          }
        });
      }
      
      socket.to(player.id).emit('room:game_started', { yourRole: role });
      socket.to(player.id).emit('game:sees', { sees });
    });
    
    // 发送给房主
    socket.emit('room:game_started', { 
      yourRole: shuffledRoles[0],
      players: room.players 
    });
    
    // 初始化游戏状态
    room.gameState = {
      phase: 'team_selection',
      currentRound: 1,
      team: [],
      votes: {},
      taskResults: [],
      goodWins: 0,
      badWins: 0,
      failedVotes: 0,
      leaderId: room.players[0]?.id
    };
    
    console.log(`房间 ${roomId} 游戏开始`);
  });
  
  // 选择队伍
  socket.on('game:select_team', (team: string[]) => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room || !room.gameState) return;
    
    const playerCount = room.players.length;
    const taskConfig = getTaskConfig(playerCount, room.gameState.currentRound);
    
    if (team.length !== taskConfig.teamSize) {
      socket.emit('error', `队伍人数必须为 ${taskConfig.teamSize}`);
      return;
    }
    
    room.gameState.team = team;
    room.gameState.phase = 'vote';
    room.gameState.votes = {};
    
    io.to(roomId).emit('game:team_proposed', {
      leaderId: room.gameState.leaderId,
      team
    });
  });
  
  // 投票
  socket.on('game:vote', (approve: boolean) => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room || !room.gameState) return;
    
    if (room.gameState.phase !== 'vote') return;
    
    room.gameState.votes[socket.id] = approve;
    
    const totalPlayers = room.players.length;
    const votedCount = Object.keys(room.gameState.votes).length;
    
    if (votedCount < totalPlayers) {
      io.to(roomId).emit('game:vote_update', {
        votedCount,
        totalCount: totalPlayers
      });
      return;
    }
    
    // 计算投票结果
    const votes = room.gameState.votes;
    const approveCount = Object.values(votes).filter((v: any) => v).length;
    const rejectCount = totalPlayers - approveCount;
    const approved = approveCount > rejectCount;
    
    io.to(roomId).emit('game:vote_result', { approved, votes });
    
    if (approved) {
      room.gameState.phase = 'task_execution';
      room.gameState.taskResults = [];
      
      io.to(roomId).emit('game:task_started', { team: room.gameState.team });
    } else {
      room.gameState.failedVotes++;
      
      if (room.gameState.failedVotes >= 5) {
        // 强制出征
        room.gameState.phase = 'task_execution';
        room.gameState.taskResults = [];
        room.gameState.failedVotes = 0;
        
        io.to(roomId).emit('game:forced_mission', { team: room.gameState.team });
      } else {
        // 更换队长
        room.gameState.phase = 'team_selection';
        rotateLeader(room);
      }
    }
  });
  
  // 任务结果
  socket.on('game:task_result', (success: boolean) => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room || !room.gameState) return;
    
    if (room.gameState.phase !== 'task_execution') return;
    
    room.gameState.taskResults.push(success);
    
    const teamSize = room.gameState.team.length;
    const submittedCount = room.gameState.taskResults.length;
    
    if (submittedCount < teamSize) {
      io.to(roomId).emit('game:task_progress', {
        submitted: submittedCount,
        total: teamSize
      });
      return;
    }
    
    // 计算任务结果
    const taskConfig = getTaskConfig(room.players.length, room.gameState.currentRound);
    const fails = room.gameState.taskResults.filter((r: any) => !r).length;
    const taskSuccess = fails < taskConfig.requiredFails;
    
    io.to(roomId).emit('game:task_completed', { success: taskSuccess });
    
    if (taskSuccess) {
      room.gameState.goodWins++;
    } else {
      room.gameState.badWins++;
    }
    
    room.gameState.currentRound++;
    room.gameState.phase = 'team_selection';
    room.gameState.team = [];
    room.gameState.votes = {};
    room.gameState.taskResults = [];
    
    rotateLeader(room);
    
    io.to(roomId).emit('game:round_ended', {
      goodWins: room.gameState.goodWins,
      badWins: room.gameState.badWins,
      roundTaskSuccess: taskSuccess
    });
    
    // 检查胜利条件
    if (room.gameState.goodWins >= 3) {
      room.gameState.phase = 'game_end';
      io.to(roomId).emit('game:ended', {
        winner: 'good',
        reason: '好人完成3次任务'
      });
    } else if (room.gameState.badWins >= 3) {
      room.gameState.phase = 'game_end';
      io.to(roomId).emit('game:ended', {
        winner: 'bad',
        reason: '坏人破坏3次任务'
      });
    }
  });
  
  // 刺客刺杀梅林
  socket.on('game:merlin_kill', (targetId: string) => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    io.to(roomId).emit('game:merlin_killed', { targetId });
    
    if (room.gameState) {
      room.gameState.phase = 'game_end';
      room.gameState.merlinKilled = true;
    }
    
    io.to(roomId).emit('game:ended', {
      winner: 'bad',
      reason: '刺客成功刺杀梅林'
    });
  });
  
  // 断开连接
  socket.on('disconnect', () => {
    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    const playerIndex = room.players.findIndex((p: any) => p.id === socket.id);
    if (playerIndex !== -1) {
      const player = room.players[playerIndex];
      room.players.splice(playerIndex, 1);
      socket.to(roomId).emit('room:player_left', player.id);
      
      if (player.isHost && room.players.length > 0) {
        room.players[0].isHost = true;
        room.hostId = room.players[0].id;
      }
    }
    
    socketRooms.delete(socket.id);
    
    if (room.players.length === 0) {
      rooms.delete(roomId);
    }
    
    console.log(`玩家断开连接: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 阿瓦隆游戏服务器运行在端口 ${PORT}`);
  console.log(`📝 游戏规则已更新（根据最新设计文档）`);
});
