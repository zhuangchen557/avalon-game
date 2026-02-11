import { v4 as uuidv4 } from 'uuid';
import { Player, Room, GameState, Role } from './types';

// 角色配置
const ROLE_CONFIGS: Record<number, Role[]> = {
  5: ['merlin', 'percival', 'loyalist', 'loyalist', 'mordred', 'assassin'],
  6: ['merlin', 'percival', 'loyalist', 'loyalist', 'mordred', 'assassin', 'oberon'],
  7: ['merlin', 'percival', 'loyalist', 'loyalist', 'loyalist', 'mordred', 'assassin', 'morgana'],
  8: ['merlin', 'percival', 'loyalist', 'loyalist', 'loyalist', 'mordred', 'assassin', 'morgana', 'oberon'],
};

export class GameEngine {
  private room: Room;
  private gameState: GameState;
  private playerRoles: Map<string, Role> = new Map();
  private socket: any;
  private players: any[];
  
  constructor(room: Room, players: any[], socket: any) {
    this.room = room;
    this.players = players;
    this.socket = socket;
    this.gameState = {
      phase: 'waiting',
      currentRound: 1,
      team: [],
      votes: {},
      taskResults: [],
      goodWins: 0,
      badWins: 0,
      failedVotes: 0,
      leaderId: players[0]?.id || '',
    };
  }
  
  // 洗牌算法
  private shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  // 分配角色
  public distributeRoles(): Map<string, Role> {
    const playerCount = this.room.players.length;
    const roles = ROLE_CONFIGS[playerCount] || ROLE_CONFIGS[7];
    const shuffledRoles = this.shuffle(roles);
    
    const roleMap = new Map<string, Role>();
    this.room.players.forEach((player, index) => {
      roleMap.set(player.id, shuffledRoles[index]);
      this.playerRoles.set(player.id, shuffledRoles[index]);
    });
    
    return roleMap;
  }
  
  // 开始游戏
  public startGame(): { roles: Map<string, Role>; initialData: any } {
    this.gameState.phase = 'role_assignment';
    const roles = this.distributeRoles();
    
    // 发送角色信息给每个玩家
    const playerData: any = {};
    this.players.forEach((player: any) => {
      const role = roles.get(player.id);
      if (role) {
        // 计算能看到的信息
        const sees: string[] = [];
        
        if (role === 'merlin') {
          // 梅林能看到所有坏人（除了莫德雷德）
          roles.forEach((r, pid) => {
            if (['mordred', 'assassin', 'morgana', 'oberon'].includes(r)) {
              sees.push(pid);
            }
          });
        } else if (role === 'percival') {
          // 派西维尔看到梅林和莫甘娜（不确定哪个是哪个）
          roles.forEach((r, pid) => {
            if (['merlin', 'morgana'].includes(r)) {
              sees.push(pid);
            }
          });
        } else if (role === 'mordred' || role === 'assassin' || role === 'morgana') {
          // 坏人能看到其他坏人（除了奥伯伦，奥伯伦也不知道其他坏人）
          roles.forEach((r, pid) => {
            if (['mordred', 'assassin', 'morgana'].includes(r) && pid !== player.id) {
              sees.push(pid);
            }
          });
        }
        
        playerData[player.id] = { role, sees };
      }
    });
    
    this.gameState.phase = 'team_selection';
    
    return {
      roles,
      initialData: playerData
    };
  }
  
  // 选择队伍
  public selectTeam(team: string[]): { success: boolean; message?: string } {
    if (this.gameState.phase !== 'team_selection') {
      return { success: false, message: '当前不是队伍选择阶段' };
    }
    
    // 验证队伍人数
    const teamSizeByRound = [3, 3, 4, 4, 5];
    const requiredSize = teamSizeByRound[this.gameState.currentRound - 1] || 3;
    
    if (team.length !== requiredSize) {
      return { success: false, message: `队伍人数必须是 ${requiredSize}` };
    }
    
    this.gameState.team = team;
    this.gameState.phase = 'vote';
    this.gameState.votes = {};
    
    return { success: true };
  }
  
  // 提交投票
  public submitVote(playerId: string, approve: boolean): { allVoted: boolean; result?: { approved: boolean; votes: Record<string, boolean> } } {
    if (this.gameState.phase !== 'vote') {
      return { allVoted: false };
    }
    
    this.gameState.votes[playerId] = approve;
    
    const totalPlayers = this.players.length;
    const votedCount = Object.keys(this.gameState.votes).length;
    
    if (votedCount < totalPlayers) {
      return { allVoted: false };
    }
    
    // 计算投票结果
    const votes = this.gameState.votes;
    const approveCount = Object.values(votes).filter(v => v).length;
    const rejectCount = totalPlayers - approveCount;
    const approved = rejectCount < approveCount; // 简单多数决
    
    if (approved) {
      this.gameState.phase = 'task_execution';
    } else {
      this.gameState.failedVotes++;
      if (this.gameState.failedVotes >= 5) {
        // 坏人获胜
        return { 
          allVoted: true, 
          result: { approved: false, votes } 
        };
      }
      this.gameState.phase = 'team_selection';
      // 更换队长
      this.rotateLeader();
    }
    
    return { allVoted: true, result: { approved, votes } };
  }
  
  // 提交任务结果
  public submitTaskResult(playerId: string, success: boolean): { allSubmitted: boolean; taskSuccess?: boolean } {
    if (this.gameState.phase !== 'task_execution') {
      return { allSubmitted: false };
    }
    
    // 记录任务结果
    this.gameState.taskResults.push(success);
    
    const teamSize = this.gameState.team.length;
    const submittedCount = this.gameState.taskResults.length;
    
    if (submittedCount < teamSize) {
      return { allSubmitted: false };
    }
    
    // 计算任务结果
    const fails = this.gameState.taskResults.filter(r => !r).length;
    const taskSuccess = fails === 0; // 需要至少一张失败票才算失败
    
    // 更新回合数
    if (taskSuccess) {
      this.gameState.goodWins++;
    } else {
      this.gameState.badWins++;
    }
    
    this.gameState.currentRound++;
    this.gameState.phase = 'team_selection';
    this.gameState.team = [];
    this.gameState.votes = {};
    this.gameState.taskResults = [];
    this.rotateLeader();
    
    // 检查胜利条件
    if (this.gameState.goodWins >= 3) {
      this.gameState.phase = 'game_end';
      return { allSubmitted: true, taskSuccess };
    }
    
    if (this.gameState.badWins >= 3) {
      this.gameState.phase = 'game_end';
      return { allSubmitted: true, taskSuccess };
    }
    
    return { allSubmitted: true, taskSuccess };
  }
  
  // 更换队长
  private rotateLeader(): void {
    const currentIndex = this.players.findIndex((p: any) => p.id === this.gameState.leaderId);
    const nextIndex = (currentIndex + 1) % this.players.length;
    this.gameState.leaderId = this.players[nextIndex]?.id || '';
  }
  
  // 获取当前游戏状态
  public getGameState(): GameState {
    return { ...this.gameState };
  }
  
  // 获取玩家角色
  public getPlayerRole(playerId: string): Role | undefined {
    return this.playerRoles.get(playerId);
  }
}
