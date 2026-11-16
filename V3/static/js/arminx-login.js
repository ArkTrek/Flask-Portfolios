/* ============================================================
   ARMINX LOGIN — terminal-style login flow.
   Extracted from inline <script> for CSP compliance.
   ============================================================ */
(function () {
  'use strict';

  var output = document.getElementById('terminal-output');
  var input = document.getElementById('terminal-input');
  var promptText = document.getElementById('prompt-text');
  var hiddenUsername = document.getElementById('hidden-username');
  var hiddenPassword = document.getElementById('hidden-password');
  var loginForm = document.getElementById('login-form');
  var container = document.getElementById('terminal-container');
  if (!input) return;

  var state = 0; // 0: init, 1: wait username, 2: wait password
  var matrixInterval = null;

  /* ---------- Loader log stream (cosmetic) ---------- */
  var logsContainer = document.getElementById('hacker-logs');
  if (logsContainer) {
    var logs = [
      'Bypassing External Firewalls...',
      'Decrypting RSA 4096-bit Handshake...',
      'Injecting Rootkit Payload into memory...',
      'Overriding Central Node Protocols...',
      'Disabling Security Cameras in Sector 7...',
      'Extracting Root Hashes...',
      'Compiling Decryption Keys (73%)...',
      'Accessing Secured Database...',
      'Rerouting DNS through 14 Proxies...',
      'Establishing Secure SSH Tunnel...',
      'Dumping Memory Addresses: 0x00F83C...',
      'Pinging Local Subnet: 192.168.0.1...',
      'Decrypting Admin Password Hash...',
      'Uploading Terminal Module...'
    ];
    var logCounter = 0;
    var logInterval = setInterval(function () {
      if (logCounter > 40) { clearInterval(logInterval); return; }
      var logLine = document.createElement('div');
      logLine.innerText = '[' + new Date().toISOString() + '] SYSTEM: ' + logs[Math.floor(Math.random() * logs.length)];
      logsContainer.prepend(logLine);
      logCounter++;
    }, 70);
  }

  container.addEventListener('click', function () { input.focus(); });
  input.focus();

  function printLine(text, colorClass) {
    var div = document.createElement('div');
    div.className = colorClass || 'text-terminal-green';
    div.innerHTML = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    if ((e.ctrlKey && (key === 'c' || key === 'x')) || (key === 'c' && matrixInterval)) {
      if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
        printLine('^C', 'text-white');
        printLine('System restored.', 'text-tech-cyan');
        input.disabled = false;
        setTimeout(function () { input.focus(); }, 10);
      }
    }
  });

  function trollMessage() {
    var trolls = [
      '[ERROR] User is not in the sudoers file. This incident will be reported to Santa.',
      '[ERROR] Nice try. My firewalls are laughing at you.',
      '[ERROR] Initiating self-destruct sequence in 3... 2... 1... Just kidding.',
      '[ERROR] Access Denied. Have you tried asking nicely?',
      '[ERROR] Sudo privileges revoked due to excessive keyboard smashing.',
      '[ERROR] What do you think this is, Linux? Oh wait... still denied.',
      '[ERROR] I can\'t let you do that, Bro!',
      '[ERROR] Trust me, you don\'t want these permissions.'
    ];
    var r;
    do { r = Math.floor(Math.random() * trolls.length); } while (trolls.length > 1 && r === trollMessage.last);
    trollMessage.last = r;
    printLine(trolls[r], 'text-red-500');
  }

  function jokeMessage() {
    var jokes = [
      'Why do programmers prefer dark mode? Because light attracts bugs.',
      "I'd tell you a UDP joke, but you might not get it.",
      "There are 10 types of people: those who understand binary, and those who don't.",
      "A SQL query goes into a bar, walks up to two tables and asks... 'Can I join you?'",
      "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
      "Programming is 10% writing code and 90% understanding why it's not working."
    ];
    printLine(jokes[Math.floor(Math.random() * jokes.length)], 'text-tech-cyan');
  }

  function quoteMessage() {
    var quotes = [
      "'Talk is cheap. Show me the code.' - Linus Torvalds",
      "'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.' - Martin Fowler",
      "'Truth can only be found in one place: the code.' - Robert C. Martin",
      "'If debugging is the process of removing software bugs, then programming must be the process of putting them in.' - Edsger Dijkstra"
    ];
    printLine(quotes[Math.floor(Math.random() * quotes.length)], 'text-tech-cyan');
  }

  function streamPing(host) {
    printLine('Pinging ' + host + '...');
    input.disabled = true;
    fetch('/arminx/api/ping?host=' + encodeURIComponent(host))
      .then(function (res) {
        if (!res.ok) {
          return res.text().then(function (text) {
            printLine(text, 'text-red-500');
            input.disabled = false;
            setTimeout(function () { input.focus(); }, 10);
          });
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder();

        function readChunk() {
          return reader.read().then(function (result) {
            if (result.done) {
              input.disabled = false;
              setTimeout(function () { input.focus(); }, 10);
              return;
            }
            decoder.decode(result.value, { stream: true }).split('\n').forEach(function (line) {
              if (line.trim() !== '') printLine(line);
            });
            return readChunk();
          });
        }
        return readChunk();
      })
      .catch(function () {
        printLine('Request failed.', 'text-red-500');
        input.disabled = false;
        setTimeout(function () { input.focus(); }, 10);
      });
  }

  function whoami() {
    printLine('Fetching identity protocols...');
    input.disabled = true;
    fetch('/arminx/api/whoami')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.ip) {
          printLine('Network Identity IP: ' + data.ip, 'text-tech-cyan');
          printLine('[LOGGED to secure backend matrix]', 'text-terminal-green/50 text-xs');
        } else {
          printLine('GUEST_USER_' + Math.floor(1000 + Math.random() * 9000), 'text-tech-cyan');
        }
        input.disabled = false;
        setTimeout(function () { input.focus(); }, 10);
      })
      .catch(function () {
        printLine('GUEST_USER_' + Math.floor(1000 + Math.random() * 9000), 'text-tech-cyan');
        input.disabled = false;
        setTimeout(function () { input.focus(); }, 10);
      });
  }

  function linksCommand(cmdArgs) {
    var category = cmdArgs[1] ? cmdArgs[1].toLowerCase() : null;
    var link = function (url) { return '<a href="' + url + '" target="_blank" class="underline hover:text-white">' + url + '</a>'; };
    var categories = {
      social: [link('https://github.com/arktrek'), link('https://www.linkedin.com/in/arpitramesan')],
      projects: [
        link('https://github.com/ArkTrek/WhatsBombDetector'),
        link('https://github.com/arktrek/BDDS'),
        link('https://github.com/ArkTrek/Theyyam-Detection-System')
      ],
      webapp: [
        link('https://armaps.pythonanywhere.com/'),
        link('https://pin3pin.pythonanywhere.com/'),
        link('https://dreamtie.pythonanywhere.com/'),
        link('https://saspoworld.pythonanywhere.com/'),
        link('https://aisitegen.pythonanywhere.com/'),
        link('https://studiobeyond.pythonanywhere.com/'),
        link('https://quotator.pythonanywhere.com/')
      ],
      contact: [link('mailto:arpitramesan777@gmail.com')]
    };
    if (!category) {
      printLine('Link Categories:', 'text-tech-cyan');
      printLine('  links social    - Social media profiles');
      printLine('  links projects  - Ongoing and completed projects');
      printLine('  links webapp    - Internal web application routes');
      printLine('  links contact   - Contact information');
    } else if (categories[category]) {
      printLine('--- ' + category.toUpperCase() + ' LINKS ---', 'text-tech-cyan');
      categories[category].forEach(function (l) { printLine(l); });
    } else {
      printLine('Category not found: ' + category, 'text-red-500');
      printLine('Available: social, projects, webapp, contact');
    }
  }

  input.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var val = input.value.trim();

    if (state === 0) {
      printLine('> ' + val);
      var cmdArgs = val.split(/\s+/);
      var cmd = cmdArgs[0].toLowerCase().trim();
      if (cmd === 'tron') {
        printLine('PROTOCOL OVERRIDE INITIATED.', 'text-tech-cyan');
        printLine('IDENTITY REQUIRED:');
        promptText.innerText = 'USERNAME: ';
        state = 1;
      } else if (cmd === 'help') {
        printLine('Available commands:');
        printLine('  about       - Display system owner information');
        printLine('  clear       - Clear terminal output');
        printLine('  exit        - Terminate session and return to Root');
        printLine('  home        - Return to the Access Protocol (Root)');
        printLine('  joke        - Retrieve randomized humor module');
        printLine('  links       - Browse system directory links');
        printLine('  matrix      - Enter the construct');
        printLine('  ping        - Send ICMP ECHO_REQUEST to network hosts');
        printLine('  quote       - Access historical data fragment');
        printLine('  sudo        - Execute a command as another user');
        printLine('  whoami      - Print effective user id');
      } else if (cmd === 'home' || cmd === 'exit') {
        printLine('Redirecting to Access Protocol (Root)...', 'text-tech-cyan');
        setTimeout(function () { window.location.href = '/'; }, 500);
      } else if (cmd === 'ping') {
        streamPing(cmdArgs[1] || '127.0.0.1');
      } else if (cmd === 'whoami') {
        whoami();
      } else if (cmd === 'sudo') {
        trollMessage();
      } else if (cmd === 'clear' || cmd === 'cls') {
        output.innerHTML = '';
      } else if (cmd === 'matrix') {
        input.disabled = true;
        printLine('Press Ctrl+C/Ctrl+X or SHAKE DEVICE to exit...', 'text-yellow-400');
        matrixInterval = setInterval(function () {
          var str = '';
          for (var i = 0; i < 30; i++) {
            str += String.fromCharCode(33 + Math.random() * 94) + ' ';
          }
          printLine(str, 'text-terminal-green opacity-50');
        }, 50);
      } else if (cmd === 'about') {
        printLine('ARMINX OS v2.0 - Developed by Arpit Ramesan.', 'text-tech-cyan');
        printLine('Core systems running at optimal capacity.');
      } else if (cmd === 'joke') {
        jokeMessage();
      } else if (cmd === 'quote') {
        quoteMessage();
      } else if (cmd === 'links') {
        linksCommand(cmdArgs);
      } else if (val !== '') {
        printLine('Command not recognized: ' + val, 'text-red-500');
        printLine("Type 'help' for available commands.", 'text-terminal-green/70');
      }
      input.value = '';
    } else if (state === 1) {
      printLine('USERNAME: ' + val);
      if (val !== '') {
        hiddenUsername.value = val;
        printLine('PASSKEY REQUIRED:');
        promptText.innerText = 'PASSWORD: ';
        input.type = 'password';
        state = 2;
      } else {
        printLine('Invalid identity.', 'text-red-500');
      }
      input.value = '';
    } else if (state === 2) {
      printLine('PASSWORD: ' + '*'.repeat(val.length));
      if (val !== '') {
        hiddenPassword.value = val;
        printLine('VERIFYING...', 'text-tech-cyan');
        input.disabled = true;
        loginForm.submit();
      } else {
        printLine('Invalid passkey.', 'text-red-500');
      }
      input.value = '';
    }
  });

  // Shake Detection for Matrix Exit
  var lastX = null, lastY = null, lastZ = null;
  var lastTime = new Date().getTime();
  var SHAKE_THRESHOLD = 15;

  if (window.DeviceMotionEvent) {
    window.addEventListener('devicemotion', function (e) {
      if (!matrixInterval) return;
      var current = e.accelerationIncludingGravity;
      if (!current || current.x === null) return;

      var currTime = new Date().getTime();
      if ((currTime - lastTime) > 100) {
        var diffTime = currTime - lastTime;
        var speed = Math.abs(current.x + current.y + current.z - lastX - lastY - lastZ) / diffTime * 10000;

        if (speed > SHAKE_THRESHOLD * 100) {
          clearInterval(matrixInterval);
          matrixInterval = null;
          printLine('SHAKE DETECTED', 'text-white');
          printLine('System restored.', 'text-tech-cyan');
          input.disabled = false;
          setTimeout(function () { input.focus(); }, 10);
        }
        lastTime = currTime;
        lastX = current.x;
        lastY = current.y;
        lastZ = current.z;
      }
    }, false);

    container.addEventListener('click', function () {
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission().catch(console.error);
      }
    }, { once: true });
  }
})();
