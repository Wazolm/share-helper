// 修复标红：显式告诉 TS 数据的格式
document.addEventListener('DOMContentLoaded', async () => {
  const data = await browser.storage.sync.get<{ weiboLimit: number }>({ weiboLimit: 35 });
  (document.getElementById('weiboLimit') as HTMLInputElement).value = data.weiboLimit.toString();
});

document.getElementById('save')?.addEventListener('click', async () => {
  let val = parseInt((document.getElementById('weiboLimit') as HTMLInputElement).value, 10);
  if (isNaN(val) || val < 5) val = 5;
  if (val > 100) val = 100;
  
  await browser.storage.sync.set({ weiboLimit: val });
  
  const status = document.getElementById('status')!;
  status.style.display = 'block';
  setTimeout(() => { status.style.display = 'none'; }, 2000);
});