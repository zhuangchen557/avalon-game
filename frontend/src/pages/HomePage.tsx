import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore'

export default function HomePage() {
  const [nickname, setNickname] = useState('')
  const [roomId, setRoomId] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const navigate = useNavigate()
  const { createRoom, joinRoom, connect } = useGameStore()
  
  const handleCreateRoom = () => {
    if (!nickname.trim()) {
      alert('请输入昵称')
      return
    }
    
    connect('http://localhost:3001')
    createRoom(nickname.trim(), 7)  // 默认7人房间
    setShowCreate(false)
  }
  
  const handleJoinRoom = () => {
    if (!nickname.trim()) {
      alert('请输入昵称')
      return
    }
    if (!roomId.trim()) {
      alert('请输入房间号')
      return
    }
    
    connect('http://localhost:3001')
    joinRoom(roomId.trim(), nickname.trim())
    navigate(`/room/${roomId.trim()}`)
  }
  
  return (
    <div className="game-container" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      minHeight: '100vh' 
    }}>
      <h1 className="title" style={{ fontSize: '48px', marginBottom: '48px' }}>
        🎭 阿瓦隆
        <span style={{ fontSize: '18px', display: 'block', marginTop: '8px', opacity: 0.8 }}>
          多人在线桌游平台
        </span>
      </h1>
      
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <input
          type="text"
          className="input"
          placeholder="请输入你的昵称"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />
        
        {!showCreate ? (
          <>
            <input
              type="text"
              className="input"
              placeholder="请输入房间号"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', marginBottom: '12px' }}
              onClick={handleJoinRoom}
            >
              🚪 加入房间
            </button>
            
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%' }}
              onClick={() => setShowCreate(true)}
            >
              ➕ 创建新房间
            </button>
          </>
        ) : (
          <>
            <p style={{ marginBottom: '16px', opacity: 0.8 }}>
              创建7人房间（支持5-10人）
            </p>
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', marginBottom: '12px' }}
              onClick={handleCreateRoom}
            >
              ✓ 确认创建
            </button>
            
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%' }}
              onClick={() => setShowCreate(false)}
            >
              ← 返回
            </button>
          </>
        )}
      </div>
      
      <div style={{ marginTop: '48px', textAlign: 'center', opacity: 0.7 }}>
        <h3 style={{ marginBottom: '16px' }}>🎲 游戏规则</h3>
        <p style={{ fontSize: '14px', lineHeight: '1.8' }}>
          阿瓦隆是一个社交推理游戏<br/>
          好人阵营需要完成3次任务<br/>
          坏人阵营需要破坏3次任务或刺杀梅林
        </p>
      </div>
    </div>
  )
}
