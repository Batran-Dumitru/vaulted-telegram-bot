# Records docs/demo.mp4 + docs/demo.gif from one live 1Claw run: vhs docs/demo.tape (from the repo root).
# Then an ffmpeg pass adds the animated build-log intro and "What I learned" outro.
Output docs/demo.mp4
Output docs/demo.gif
Set Shell bash
Set FontSize 18
Set Width 1280
Set Height 720
Set Padding 28
Set Margin 24
Set MarginFill "#d79921"
Set BorderRadius 10
Set WindowBar RingsRight
Set WindowBarSize 36
Set TypingSpeed 25ms
Set Theme "Gruvbox Light"
Set WaitPattern /build \$$/

Hide
Type "export PS1='\[\e[1;33m\]build\[\e[0m\] \$ ' && clear" Enter
Show
Type "# 01 goal: a Telegram bot whose token is not in the code, the repo or .env" Enter
Type "cut -d= -f1 .env | grep -v '#'   # only an agent key and ids" Enter Sleep 3s
Type "grep -rIl 'bot-token' src | head -3   # the code knows only the vault path" Enter Sleep 3s
Type "# 02 run: the bot reads the token from 1Claw once, at startup" Enter
Type "npm start" Enter
Wait+Screen /Running as/
Sleep 3s
Ctrl+C
Sleep 1s
Type "# 03 result: the token was never printed, logged or written to disk" Enter
Sleep 3s
