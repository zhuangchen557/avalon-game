import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore'
import { Role, ROLE_INFO, TASK_CONFIGS, ROLE_CONFIGS } from '../types'

export default function GamePage() {
  const { roomId } = useParams()
  const { room, gameState, yourRole, selectTeam, vote, submitTaskResult } = useGameStore()
  const [showRole, setShowRole] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<string[]>([])
  
  if (!room || !gameState) {
    return (
      <div className="game-container" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        minHeight: '100vh' 
      }}>
        <p>加载中...</p>
      </div>
    )
  }
  
  const isLeader = gameState.leaderId === room.players[0]?.id
  const currentPlayer = room.players.find(p => p.id === room.players[0]?.id)
  
  // 获取任务配置
  const playerCount = room.players.length
  const taskConfigs = TASK_CONFIGS[playerCount] || TASK_CONFIGS[7]
  const currentTask = taskConfigs[gameState.currentRound - 1]
  
  // 计算当前回合需要的人数
  const requiredTeamSize = currentTask?.teamSize || 3
  
  // 检查是否是队伍成员
  const isTeamMember = gameState.team.includes(currentPlayer?.id || '')
  
  const handleSelectPlayer = (playerId: string) => {
    if (!isLeader) return
    
    if (selectedTeam.includes(playerId)) {
      setSelectedTeam(selectedTeam.filter(id => id !== playerId))
    } else if (selectedTeam.length < requiredTeamSize) {
      setSelectedTeam([...selectedTeam, playerId])
    }
  }
  
  const handleConfirmTeam = () => {
    if (selectedTeam.length === requiredTeamSize) {
      selectTeam(selectedTeam)
    }
  }
  
  return (
    <div className="game-container" style={{ minHeight: '100vh' }}>
      {/* 显示角色按钮 */}
      <button 
        className="btn btn-secondary" 
        onClick={() => setShowRole(!showRole)}
        style={{ position: 'fixed', top: '20px', right: '20px' }}
      >
        {showRole ? '🙈 隐藏角色' : '👁️ 查看角色'}
      </button>
      
      {/* 角色展示 */}
      {showRole && yourRole && ROLE_INFO[yourRole] && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.9)',
          padding: '32px',
          borderRadius: '16px',
          zIndex: 100,
          textAlign: 'center'
        }}>
          <div 
            className={`role-card ${ROLE_INFO[yourRole].team}`}
            style={{ width: '200px', height: '280px', margin: '0 auto 16px' }}
          >
            <div style={{ fontSize: '64px' }}>{ROLE_INFO[yourRole].icon}</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{ROLE_INFO[yourRole].name}</div>
            <div style={{ fontSize: '12px', marginTop: '8px' }}>
              {ROLE_INFO[yourRole].team === 'good' ? '😊 好人阵营' : '😈 坏人阵营'}
            </div>
          </div>
          <p style={{ marginTop: '16px', opacity: 0.8 }}>{ROLE_INFO[yourRole].description}</p>
          <button 
            className="btn btn-secondary" 
            onClick={() => setShowRole(false)}
            style={{ marginTop: '16px' }}
          >
            关闭
          </button>
        </div>
      )}
      
      {/* 标题 */}
      <h1 className="title" style={{ fontSize: '32px' }}>
        🎭 阿瓦隆 - 第{gameState.currentRound}回合
        <span style={{ fontSize: '14px', display: 'block', marginTop: '8px', opacity: 0.7 }}>
          需要 {requiredTeamSize} 人执行任务 {currentTask?.requiredFails > 1 ? '(保护轮)' : ''}
        </span>
      </h1>
      
      {/* 任务进度 */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '12px' }}>📊 任务进度</h2>
        <div className="task-indicator">
          {[0, 1, 2, 3, 4].map((i) => (
            <div 
              key={i}
              className={
                i < gameState.goodWins ? 'task-success' :
                i < gameState.badWins ? 'task-fail' : 'task-pending'
              }
            />
          ))}
        </div>
        <p style={{ opacity: 0.7, fontSize: '14px' }}>
          好人已完成 {gameState.goodWins}/3 任务 | 坏人已破坏 {gameState.badWins}/3 任务
        </p>
        {gameState.failedVotes > 0 && (
          <p style={{ color: '#f45c43', fontSize: '14px', marginTop: '8px' }}>
            ⚠️ 连续投票失败: {gameState.failedVotes}/5
          </p>
        )}
      </div>
      
      {/* 队长提示 */}
      {isLeader && gameState.phase === 'team_selection' && (
        <div className="card" style={{ marginBottom: '24px', background: 'rgba(102, 126, 234, 0.2)' }}>
          <p>👑 你现在是队长，请选择 {requiredTeamSize} 名玩家执行任务</p>
          <p style={{ fontSize: '12px', opacity: 0.7, marginTop: '8px' }}>
            已选择: {selectedTeam.length}/{requiredTeamSize}
          </p>
          {selectedTeam.length === requiredTeamSize && (
            <button 
              className="btn btn-primary" 
              onClick={handleConfirmTeam}
              style={{ marginTop: '12px' }}
            >
              ✓ 确认队伍
            </button>
          )}
        </div>
      )}
      
      {/* 玩家列表 */}
      <div className="card">
        <h2 style={{ marginBottom: '16px' }}>👥 玩家列表</h2>
        {room.players.map((player) => {
          const isSelected = selectedTeam.includes(player.id)
          const isInTeam = gameState.team.includes(player.id)
          
          return (
            <div
              key={player.id}
              onClick={() => handleSelectPlayer(player.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                marginBottom: '8px',
                background: isSelected ? 'rgba(102, 126, 234, 0.3)' :
                           isInTeam ? 'rgba(56, 239, 125, 0.2)' : 'rgba(255,255,255,0.05)',
                borderRadius: '8px',
                cursor: isLeader && gameState.phase === 'team_selection' ? 'pointer' : 'default',
                border: isSelected ? '2px solid #667eea' : '2px solid transparent',
                transition: 'all 0.3s ease'
              }}
            >
              <div className="avatar" style={{ width: '48px', height: '48px', fontSize: '20px' }}>
                {player.nickname[0].toUpperCase()}
              </div>
              <span style={{ flex: 1 }}>{player.nickname}</span>
              {isInTeam && <span style={{ fontSize: '12px', color: '#38ef7d' }}>✓ 执行任务中</span>}
            </div>
          )
        })}
      </div>
      
      {/* 投票阶段 */}
      {gameState.phase === 'vote' && !isTeamMember && (
        <div className="card" style={{ marginTop: '24px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '16px' }}>🗳️ 请投票</h3>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => vote(true)}>
              ✅ 同意
            </button>
            <button 
              className="btn" 
              onClick={() => vote(false)}
              style={{ background: 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)', color: 'white' }}
            >
              ❌ 反对
            </button>
          </div>
        </div>
      )}
      
      {/* 任务执行阶段 */}
      {gameState.phase === 'task_execution' && isTeamMember && (
        <div className="card" style={{ marginTop: '24px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '16px' }}>⚔️ 执行任务</h3>
          {/* 好人只能投成功 */}
          {yourRole === 'loyalist' || yourRole === 'percival' || yourRole === 'merlin' || yourRole === 'lady' ? (
            <button className="btn btn-primary" onClick={() => submitTaskResult(true)}>
              ✅ 成功
            </button>
          ) : (
            /* 坏人可以选择 */
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => submitTaskResult(true)}>
                ✅ 成功
              </button>
              <button 
                className="btn" 
                onClick={() => submitTaskResult(false)}
                style={{ background: 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)', color: 'white' }}
              >
                ❌ 失败
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
