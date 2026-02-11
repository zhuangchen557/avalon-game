import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'
import { Room, Player, GameState, Role } from '../types'

interface GameStore {
  socket: Socket | null
  room: Room | null
  gameState: GameState | null
  currentPlayerId: string
  yourRole: Role | null
  sees: string[]  // 能看到的玩家ID
  serverUrl: string
  
  connect: (serverUrl: string) => void
  disconnect: () => void
  createRoom: (nickname: string, maxPlayers: number) => void
  joinRoom: (roomId: string, nickname: string) => void
  leaveRoom: () => void
  setReady: (isReady: boolean) => void
  startGame: () => void
  selectTeam: (team: string[]) => void
  vote: (approve: boolean) => void
  submitTaskResult: (success: boolean) => void
  killMerlin: (targetId: string) => void
}

const DEFAULT_SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

export const useGameStore = create<GameStore>((set, get) => ({
  socket: null,
  room: null,
  gameState: null,
  currentPlayerId: '',
  yourRole: null,
  sees: [],
  serverUrl: DEFAULT_SERVER_URL,
  
  connect: (serverUrl: string) => {
    const socket = io(serverUrl)
    
    socket.on('room:joined', (room: Room) => {
      set({ room })
    })
    
    socket.on('room:updated', (room: Room) => {
      set({ room })
    })
    
    socket.on('room:player_joined', (player: Player) => {
      const room = get().room
      if (room) {
        set({ room: { ...room, players: [...room.players, player] } })
      }
    })
    
    socket.on('room:player_left', (playerId: string) => {
      const room = get().room
      if (room) {
        set({ 
          room: { 
            ...room, 
            players: room.players.filter(p => p.id !== playerId) 
          } 
        })
      }
    })
    
    socket.on('room:game_started', (data: { players: Player[]; yourRole: Role }) => {
      set({ 
        yourRole: data.yourRole,
        gameState: {
          phase: 'team_selection',
          currentRound: 1,
          team: [],
          votes: {},
          taskResults: [],
          goodWins: 0,
          badWins: 0,
          failedVotes: 0,
          leaderId: data.players[0]?.id || ''
        }
      })
    })
    
    socket.on('game:phase_changed', (phase: GameState['phase']) => {
      const gameState = get().gameState
      if (gameState) {
        set({ gameState: { ...gameState, phase } })
      }
    })
    
    socket.on('game:team_proposed', (data: { leaderId: string; team: string[] }) => {
      const gameState = get().gameState
      if (gameState) {
        set({ 
          gameState: { 
            ...gameState, 
            leaderId: data.leaderId,
            team: data.team,
            votes: {}
          } 
        })
      }
    })
    
    socket.on('game:vote_result', (data: { approved: boolean; votes: Record<string, boolean> }) => {
      const gameState = get().gameState
      if (gameState) {
        set({ 
          gameState: { 
            ...gameState, 
            votes: data.votes 
          } 
        })
      }
    })
    
    socket.on('game:task_completed', (data: { success: boolean }) => {
      const gameState = get().gameState
      if (gameState) {
        set({
          gameState: {
            ...gameState,
            taskResults: [...gameState.taskResults, data.success]
          }
        })
      }
    })
    
    socket.on('game:round_ended', (data: { goodWins: number; badWins: number }) => {
      const gameState = get().gameState
      if (gameState) {
        set({
          gameState: {
            ...gameState,
            goodWins: data.goodWins,
            badWins: data.badWins,
            currentRound: gameState.currentRound + 1
          }
        })
      }
    })
    
    socket.on('game:ended', (data: { winner: 'good' | 'bad'; reason: string }) => {
      const gameState = get().gameState
      if (gameState) {
        set({ 
          gameState: { 
            ...gameState, 
            phase: 'game_end' 
          } 
        })
        alert(`游戏结束！${data.winner === 'good' ? '好人' : '坏人'}获胜 - ${data.reason}`)
      }
    })
    
    socket.on('error', (message: string) => {
      alert(message)
    })
    
    set({ socket })
  },
  
  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, room: null, gameState: null })
    }
  },
  
  createRoom: (nickname: string, maxPlayers: number) => {
    const { socket } = get()
    if (socket) {
      socket.emit('room:create', { nickname, maxPlayers })
    }
  },
  
  joinRoom: (roomId: string, nickname: string) => {
    const { socket } = get()
    if (socket) {
      socket.emit('room:join', { roomId, nickname })
    }
  },
  
  leaveRoom: () => {
    const { socket } = get()
    if (socket) {
      socket.emit('room:leave')
      set({ room: null, gameState: null, yourRole: null })
    }
  },
  
  setReady: (isReady: boolean) => {
    const { socket, room } = get()
    if (socket && room) {
      socket.emit('room:ready', isReady)
      set({
        room: {
          ...room,
          players: room.players.map(p =>
            p.id === get().currentPlayerId ? { ...p, isReady } : p
          )
        }
      })
    }
  },
  
  startGame: () => {
    const { socket } = get()
    if (socket) {
      socket.emit('room:start')
    }
  },
  
  selectTeam: (team: string[]) => {
    const { socket } = get()
    if (socket) {
      socket.emit('game:select_team', team)
    }
  },
  
  vote: (approve: boolean) => {
    const { socket } = get()
    if (socket) {
      socket.emit('game:vote', approve)
    }
  },
  
  submitTaskResult: (success: boolean) => {
    const { socket } = get()
    if (socket) {
      socket.emit('game:task_result', success)
    }
  },
  
  killMerlin: (targetId: string) => {
    const { socket } = get()
    if (socket) {
      socket.emit('game:merlin_kill', targetId)
    }
  }
}))
