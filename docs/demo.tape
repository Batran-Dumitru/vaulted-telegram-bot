# Records docs/demo.mp4 + docs/demo.gif: vhs docs/demo.tape (from the repo root). Starts the bot once, then stops it.
# Then step 3b of the demo-video skill appends docs/screenshot.png.
Output docs/demo.mp4
Output docs/demo.gif
Set Shell bash
Set FontSize 18
Set WindowBar Rings
Set Width 1280
Set Height 720
Set Padding 20
Set TypingSpeed 25ms
Set Theme "GruvboxDark"

Hide
Type "export PS1='$ ' && clear" Enter
Show

Type "# vaulted-telegram-bot: the Telegram bot token is not in the code or in .env. It lives in 1Claw" Enter
Type "cut -d= -f1 .env | grep -v '#'   # only an agent key and ids, no bot token" Enter Sleep 3s
Type "grep -rIl 'bot-token' src | head -3   # the code only knows the vault path telegram/bot-token" Enter Sleep 3s
Type "# start the bot: it reads the token from 1Claw once, at startup" Enter
Type "npm start" Enter
Wait+Screen /Running as/
Sleep 3s
Ctrl+C
Sleep 1s
Type "# stopped. The token was never printed, logged or written to disk" Enter
Sleep 3s
