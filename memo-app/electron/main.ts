import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron'
// import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
// node js 에서 filesystem에 관련된 작업을 할 module import
import fs from 'node:fs'
import { registerIpc } from './ipc-handler'

// const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(()=>{
  createWindow();
  // 파일로 따로 만든 ipc 등록
  registerIpc(win, __dirname);

});

// 상단 메뉴를 구성하기 위해
const menuTemplate : Electron.MenuItemConstructorOptions[] = [
  {
    label:"File",
    submenu:[
      {
        label:"New",
        click:()=>{
          win!.webContents.send("newClicked");
          const filePath = path.join(__dirname, "/files/untitled.txt");
          win!.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label:"Open", 
        click: () => {
          const filePath = path.join(__dirname, "/files/myMemo.txt");
          // result에는 읽은 문자열의 내용 들어있음
          const result = fs.readFileSync(filePath, "utf-8");
          // preload.ts 에 ipcRenderer에 event 발생시키면서 데이터 전달
          win!.webContents.send("opened", result);
          win!.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label:"Open2",
        click:async ()=>{
          // Promise 객체가 리턴해주는 데이터는 {canceled:취소여부, filepaths:["선택한 파일경로"]} 구조
          const {canceled, filePaths} = await dialog.showOpenDialog({
            title:"파일선택",
            filters:[{name:"Text Files", extensions:['txt', 'html', 'md']}]
          });
          // 취소되거나 선택한 파일이 없다면 함수를 끝내기
          if(canceled || filePaths.length=== 0) return;
          // result에는 읽은 문자열의 내용이 들어있다.
          const result = fs.readFileSync(filePaths[0], "utf-8");
          // preload.ts 에 ipcRenderer에 event를 발생시키면서 데이터를 전달한다.
          win!.webContents.send("opened", result);
          win!.setTitle(`메모장 (${filePaths[0]})`);
        }

      },
      {
        label:"Save",
        click:async()=>{
          const defaultPath= path.join(__dirname, '/files/myMemo.txt');
          const {filePath} = await dialog.showSaveDialog({
            defaultPath
          });
          //선택한 파일이 없다면 함수를 여기서 종료
          if(!filePath)return;
          //작성한 텍스트를 파일로 저장하겠다는 이벤트 발생시키기 (저장할 파일의 경로를 전달한다)
          win!.webContents.send("saveFileSelected", filePath);
          win!.setTitle(`메모장 (${filePath})`);
        }
      },
      {
        label:"SaveAs",
        click: async()=>{
          const {filePath} = await dialog.showSaveDialog({});
          // 선택한 파일이 없다면 함수 종료
          if(!filePath) return;
          // 작성한 텍스트 -> 파일로 저장하는 이벤트
          // 저장할 파일의 경로 전달
          win!.webContents.send("saveFileSelected", filePath);
          win!.setTitle(`메모장 (${filePath})`);
        }
      }
    ]
  },
  {
    label:"Help",
    submenu:[]
  }
  
];
// template을 이용해서 Menu 를 구성하고
const menu = Menu.buildFromTemplate(menuTemplate);
// window 메뉴에 추가되도록 한다.
Menu.setApplicationMenu(menu);
