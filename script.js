// 初始化 Gun.js (使用公共的 Relay 節點進行 P2P 連線)
// 這樣不需要自己架設後端，就可以達成即時連線
const peers = [
  'https://gun-manhattan.herokuapp.com/gun',
  'https://relay.peer.ooo/gun'
];
const gun = Gun(peers);

// 建立或連接到這個應用程式的專屬節點
// 為了避免跟其他人撞名，這裡使用一個較獨特的名稱
const roomId = window.location.hash.slice(1) || 'why-board-edu-default-room';
const board = gun.get('why-board-edu-quadrants').get(roomId);

// 如果網址沒有 hash，自動加上預設的房間號，方便分享
if (!window.location.hash) {
  window.location.hash = roomId;
}

// 取得所有 textarea 元素
const textareas = {
  q1: document.querySelector('#q1 .chalk-text'),
  q2: document.querySelector('#q2 .chalk-text'),
  q3: document.querySelector('#q3 .chalk-text'),
  q4: document.querySelector('#q4 .chalk-text')
};

// 用來防止自己輸入時被 Gun.js 的資料覆蓋導致游標亂跑
let isTyping = {
  q1: false,
  q2: false,
  q3: false,
  q4: false
};

// 綁定輸入事件：當你在黑板上寫字時，同步到 Gun.js 網路
Object.keys(textareas).forEach(quadrantId => {
  const textarea = textareas[quadrantId];
  
  // 監聽輸入
  textarea.addEventListener('input', (e) => {
    isTyping[quadrantId] = true;
    board.get(quadrantId).put(e.target.value);
  });

  // 當失去焦點或一段時間沒輸入後，解除鎖定
  textarea.addEventListener('blur', () => {
    isTyping[quadrantId] = false;
  });
});

// 監聽來自 Gun.js 的即時資料變更：當別人寫字時，更新你的黑板
Object.keys(textareas).forEach(quadrantId => {
  board.get(quadrantId).on((data) => {
    // 只有在我們沒有正在輸入這個區塊的時候，才更新內容
    // 否則會干擾目前的輸入體驗
    if (!isTyping[quadrantId]) {
      // 檢查是否為空值，避免 undefined
      textareas[quadrantId].value = data || '';
    }
  });
});

// 簡單的狀態顯示
gun.on('hi', peer => {
  document.getElementById('sync-status').textContent = '🟢 已連線 - 即時同步中';
});
gun.on('bye', peer => {
  document.getElementById('sync-status').textContent = '🔴 連線中斷 - 嘗試重新連線';
});
