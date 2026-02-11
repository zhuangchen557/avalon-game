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

// 任务配置
export interface TaskConfig {
  round: number
  teamSize: number
  requiredFails: number  // 需要多少失败票才判定任务失败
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
