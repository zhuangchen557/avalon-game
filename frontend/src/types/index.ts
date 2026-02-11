// 玩家类型
export interface Player {
  id: string
  nickname: string
  avatar?: string
  isReady: boolean
  isHost: boolean
  role?: Role
}

// 房间类型
export interface Room {
  id: string
  players: Player[]
  status: 'waiting' | 'playing' | 'ended'
  maxPlayers: number
  hostId: string
  gameState?: GameState
}

// 角色类型
export type Role = 
  | 'merlin'      // 梅林
  | 'percival'    // 派西维尔
  | 'loyalist'    // 忠臣
  | 'morgana'     // 莫甘娜
  | 'assassin'    // 刺客
  | 'oberon'      // 奥伯伦
  | 'mordred'     // 莫德雷德
  | 'servant'     // 爪牙
  | 'lady'        // 湖之女神

// 游戏阶段
export type GamePhase = 
  | 'waiting'           // 等待
  | 'night'             // 夜间阶段（角色能力）
  | 'team_selection'    // 队伍选择
  | 'vote'              // 投票
  | 'task_execution'    // 任务执行
  | 'result_reveal'     // 结果展示
  | 'lady_reveal'       // 湖之女神验人
  | 'game_end'          // 游戏结束

// 游戏状态
export interface GameState {
  phase: GamePhase
  currentRound: number
  team: string[]  // 队伍成员ID
  votes: Record<string, boolean>  // 玩家ID -> 投票结果
  taskResults: boolean[]  // 任务结果列表
  goodWins: number
  badWins: number
  failedVotes: number
  leaderId: string
  merlinKilled?: boolean
  ladyId?: string  // 当前湖之女神ID
  ladyTargetId?: string  // 湖之女神验人目标
  protectedRound?: number  // 保护轮（需要2张失败票）
}

// 任务配置
export interface TaskConfig {
  round: number
  teamSize: number
  requiredFails: number  // 需要多少失败票才判定任务失败
}

// WebSocket事件类型
export interface ServerToClientEvents {
  'room:created': (data: { roomId: string; playerId: string }) => void
  'room:joined': (room: Room) => void
  'room:updated': (room: Room) => void
  'room:player_joined': (player: Player) => void
  'room:player_left': (playerId: string) => void
  'room:game_started': (data: { yourRole: Role; players?: Player[] }) => void
  'game:sees': (data: { sees: string[] }) => void
  'game:phase_changed': (phase: GamePhase) => void
  'game:team_proposed': (data: { leaderId: string; team: string[] }) => void
  'game:vote_started': () => void
  'game:vote_result': (data: { approved: boolean; votes: Record<string, boolean> }) => void
  'game:task_started': (data: { team: string[] }) => void
  'game:task_completed': (data: { success: boolean }) => void
  'game:round_ended': (data: { goodWins: number; badWins: number; roundTaskSuccess: boolean }) => void
  'game:lady_ability': (data: { canUse: boolean; availableTargets: string[] }) => void
  'game:lady_result': (data: { targetId: string; isGood: boolean }) => void
  'game:assassin_ability': (data: { canUse: boolean; targets: string[] }) => void
  'game:ended': (data: { winner: 'good' | 'bad'; reason: string }) => void
  error: (message: string) => void
}

export interface ClientToServerEvents {
  'room:create': (data: { nickname: string; maxPlayers: number }) => void
  'room:join': (data: { roomId: string; nickname: string }) => void
  'room:leave': () => void
  'room:ready': (isReady: boolean) => void
  'room:start': () => void
  'game:select_team': (team: string[]) => void
  'game:vote': (approve: boolean) => void
  'game:task_result': (success: boolean) => void
  'game:lady_use_ability': (targetId: string) => void
  'game:merlin_kill': (targetId: string) => void
}

// 角色配置
export const ROLE_CONFIGS: Record<number, Role[]> = {
  5: ['merlin', 'percival', 'loyalist', 'morgana', 'assassin'],
  6: ['merlin', 'percival', 'loyalist', 'loyalist', 'morgana', 'assassin'],
  7: ['merlin', 'percival', 'loyalist', 'loyalist', 'morgana', 'oberon', 'assassin'],
  8: ['merlin', 'percival', 'loyalist', 'loyalist', 'loyalist', 'morgana', 'assassin', 'servant'],
  9: ['merlin', 'percival', 'loyalist', 'loyalist', 'loyalist', 'loyalist', 'mordred', 'morgana', 'assassin'],
  10: ['merlin', 'percival', 'loyalist', 'loyalist', 'loyalist', 'loyalist', 'mordred', 'morgana', 'oberon', 'assassin'],
};

// 任务配置表
export const TASK_CONFIGS: Record<number, TaskConfig[]> = {
  5: [
    { round: 1, teamSize: 2, requiredFails: 1 },
    { round: 2, teamSize: 3, requiredFails: 1 },
    { round: 3, teamSize: 2, requiredFails: 1 },
    { round: 4, teamSize: 3, requiredFails: 1 },
    { round: 5, teamSize: 3, requiredFails: 1 },
  ],
  6: [
    { round: 1, teamSize: 2, requiredFails: 1 },
    { round: 2, teamSize: 3, requiredFails: 1 },
    { round: 3, teamSize: 4, requiredFails: 1 },
    { round: 4, teamSize: 3, requiredFails: 1 },
    { round: 5, teamSize: 4, requiredFails: 1 },
  ],
  7: [
    { round: 1, teamSize: 2, requiredFails: 1 },
    { round: 2, teamSize: 3, requiredFails: 1 },
    { round: 3, teamSize: 3, requiredFails: 1 },
    { round: 4, teamSize: 4, requiredFails: 2 },  // 保护轮
    { round: 5, teamSize: 4, requiredFails: 1 },
  ],
  8: [
    { round: 1, teamSize: 3, requiredFails: 1 },
    { round: 2, teamSize: 4, requiredFails: 1 },
    { round: 3, teamSize: 4, requiredFails: 1 },
    { round: 4, teamSize: 5, requiredFails: 2 },  // 保护轮
    { round: 5, teamSize: 5, requiredFails: 1 },
  ],
  9: [
    { round: 1, teamSize: 3, requiredFails: 1 },
    { round: 2, teamSize: 4, requiredFails: 1 },
    { round: 3, teamSize: 4, requiredFails: 1 },
    { round: 4, teamSize: 5, requiredFails: 2 },  // 保护轮
    { round: 5, teamSize: 5, requiredFails: 1 },
  ],
  10: [
    { round: 1, teamSize: 3, requiredFails: 1 },
    { round: 2, teamSize: 4, requiredFails: 1 },
    { round: 3, teamSize: 4, requiredFails: 1 },
    { round: 4, teamSize: 5, requiredFails: 2 },  // 保护轮
    { round: 5, teamSize: 5, requiredFails: 1 },
  ],
};

// 角色信息配置
export const ROLE_INFO: Record<Role, { name: string; icon: string; team: 'good' | 'bad'; description: string }> = {
  merlin: { name: '梅林', icon: '🧙', team: 'good', description: '知道除了莫德雷德以外的所有坏人' },
  percival: { name: '派西维尔', icon: '🤴', team: 'good', description: '知道梅林和莫甘娜，但不知道分别是谁' },
  loyalist: { name: '忠臣', icon: '🛡️', team: 'good', description: '无特殊能力，努力找出坏人' },
  morgana: { name: '莫甘娜', icon: '👸', team: 'bad', description: '可以假扮梅林迷惑派西维尔' },
  assassin: { name: '刺客', icon: '🗡️', team: 'bad', description: '好人3次任务成功后，可刺杀梅林' },
  oberon: { name: '奥伯伦', icon: '👺', team: 'bad', description: '看不到其他坏人，其他坏人也看不到他' },
  mordred: { name: '莫德雷德', icon: '👿', team: 'bad', description: '梅林看不到他' },
  servant: { name: '爪牙', icon: '🐕', team: 'bad', description: '无特殊能力，帮助坏人获胜' },
  lady: { name: '湖之女神', icon: '🧜‍♀️', team: 'good', description: '第二轮后可验人，被验者继承技能' },
};
