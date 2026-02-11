import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore'

export default function RoomPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { room, startGame, leaveRoom } = useGameStore()
  
  const handleStart = () => {
    startGame()
    navigate(`/game/${roomId}`)
  }
  
  return (
    <div className="game-container" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      minHeight: '100vh' 
    }}>
      <h1 className="title">
        🎭 房间 {roomId}
      </h1>
      
      <div className="card" style={{ width: '100%', maxWidth: '600px', marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '16px' }}>
          🏠 等待室 
          <span style={{ fontSize: '14px', opacity: 0.7 }}>
            ({room?.players.length || 0}/{room?.maxPlayers || 7})
          </span>
        </h2>
        
        {room?.players.map((player) => (
          <div 
            key={player.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              marginBottom: '8px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '8px'
            }}
          >
            <div className="avatar">
              {player.nickname[0].toUpperCase()}
            </div>
            <span style={{ flex: 1 }}>
              {player.nickname}
              {player.isHost && <span style={{ marginLeft: '8px', fontSize: '12px' }}>👑 房主</span>}
            </span>
            <span style={{ 
              padding: '4px 12px', 
              borderRadius: '4px',
              background: player.isReady ? '#38ef7d' : 'rgba(255,255,255,0.2)',
              color: player.isReady ? '#000' : '#fff'
            }}>
              {player.isReady ? '已准备' : '未准备'}
            </span>
          </div>
        ))}
      </div>
      
      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn btn-secondary" onClick={leaveRoom}>
          🚪 离开房间
        </button>
        {room?.players.every(p => p.isReady) && room.players.length >= 5 && (
          <button className="btn btn-primary" onClick={handleStart}>
            🎮 开始游戏
          </button>
        )}
      </div>
      
      <div style={{ marginTop: '48px', opacity: 0.7, textAlign: 'center' }}>
        <p>📋 游戏规则提示</p>
        <p style={{ fontSize: '14px', marginTop: '8px' }}>
          游戏需要5-10人，所有玩家准备后即可开始<br/>
          游戏开始后，每位玩家会随机获得角色
        </p>
      </div>
    </div>
  )
}
