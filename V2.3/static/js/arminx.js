/* ============================================================
   ARMINX DASHBOARD — analytics charts (vendored Chart.js) +
   terminal emulator. Extracted from inline <script> for CSP.
   ============================================================ */
(function () {
  'use strict';

  var dataEl = document.getElementById('arminx-data');
  if (!dataEl || typeof Chart === 'undefined') return;
  var ARMINX_DATA = JSON.parse(dataEl.textContent);

  var rawAnalytics = ARMINX_DATA.analytics;

  /* ================= 1. Graphical Dashboard ================= */
  var topCountry = 'N/A';
  try {
    var countries = rawAnalytics.map(function (a) { return a.country; }).filter(function (c) { return c && c !== 'Unknown'; });
    var countryCounts = {};
    countries.forEach(function (c) { countryCounts[c] = (countryCounts[c] || 0) + 1; });
    var maxCount = 0;
    Object.keys(countryCounts).forEach(function (c) {
      if (countryCounts[c] > maxCount) { maxCount = countryCounts[c]; topCountry = c; }
    });
    document.getElementById('top-country').textContent = topCountry;

    // Traffic over last 7 days
    var dateCounts = {};
    var today = new Date();
    var labels = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today);
      d.setDate(d.getDate() - i);
      var dateStr = d.toISOString().split('T')[0];
      labels.push(dateStr);
      dateCounts[dateStr] = 0;
    }
    rawAnalytics.forEach(function (a) {
      if (!a.date) return;
      var dStr = a.date.split(' ')[0];
      if (dateCounts[dStr] !== undefined) dateCounts[dStr]++;
    });
    var data = labels.map(function (l) { return dateCounts[l]; });

    var GRID = 'rgba(255, 255, 255, 0.05)';
    var TICK = 'rgba(255, 255, 255, 0.5)';
    var LEGEND = { position: 'bottom', labels: { color: 'rgba(255, 255, 255, 0.7)', font: { size: 10 } } };
    var NO_LEGEND = { display: false };

    new Chart(document.getElementById('trafficChart'), {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Page Views', data: data,
          borderColor: '#06B6D4', backgroundColor: 'rgba(6, 182, 212, 0.1)',
          borderWidth: 2, tension: 0.3, fill: true
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: NO_LEGEND },
        scales: {
          y: { beginAtZero: true, grid: { color: GRID }, ticks: { color: TICK } },
          x: { grid: { color: GRID }, ticks: { color: TICK } }
        }
      }
    });

    // Top Paths
    var pathCounts = {};
    rawAnalytics.forEach(function (a) {
      var p = a.path || '/';
      pathCounts[p] = (pathCounts[p] || 0) + 1;
    });
    var sortedPaths = Object.entries(pathCounts).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);

    new Chart(document.getElementById('pathsChart'), {
      type: 'bar',
      data: {
        labels: sortedPaths.map(function (p) { return p[0]; }),
        datasets: [{
          label: 'Views', data: sortedPaths.map(function (p) { return p[1]; }),
          backgroundColor: 'rgba(168, 85, 247, 0.4)', borderColor: '#A855F7', borderWidth: 1
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: NO_LEGEND },
        scales: {
          y: { beginAtZero: true, grid: { color: GRID }, ticks: { color: TICK, stepSize: 1 } },
          x: { display: false }
        }
      }
    });

    // Devices
    var devCounts = {};
    rawAnalytics.forEach(function (a) {
      var d = a.device_type || 'Unknown';
      devCounts[d] = (devCounts[d] || 0) + 1;
    });
    new Chart(document.getElementById('devicesChart'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(devCounts),
        datasets: [{
          data: Object.values(devCounts),
          backgroundColor: ['rgba(6, 182, 212, 0.6)', 'rgba(168, 85, 247, 0.6)', 'rgba(234, 88, 12, 0.6)'],
          borderColor: '#0a0a0c', borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: LEGEND } }
    });

    // Countries
    var cCounts = {};
    rawAnalytics.forEach(function (a) {
      var c = (a.country && a.country !== 'Unknown') ? a.country : 'Unknown';
      cCounts[c] = (cCounts[c] || 0) + 1;
    });
    var sortedCountries = Object.entries(cCounts).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    new Chart(document.getElementById('countriesChart'), {
      type: 'bar',
      data: {
        labels: sortedCountries.map(function (p) { return p[0]; }),
        datasets: [{
          label: 'Views', data: sortedCountries.map(function (p) { return p[1]; }),
          backgroundColor: 'rgba(59, 130, 246, 0.4)', borderColor: '#3b82f6', borderWidth: 1
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: NO_LEGEND },
        scales: {
          x: { beginAtZero: true, grid: { color: GRID }, ticks: { color: TICK, stepSize: 1 } },
          y: { grid: { display: false }, ticks: { color: TICK } }
        }
      }
    });

    // Operating Systems
    var osCounts = {};
    rawAnalytics.forEach(function (a) {
      var o = a.os || 'Unknown';
      osCounts[o] = (osCounts[o] || 0) + 1;
    });
    new Chart(document.getElementById('osChart'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(osCounts),
        datasets: [{
          data: Object.values(osCounts),
          backgroundColor: ['#06B6D4', '#3B82F6', '#A855F7', '#F97316', '#EAB308', '#22C55E'],
          borderColor: '#0a0a0c', borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: LEGEND } }
    });

    // Browsers & Bots
    var brCounts = {};
    var botCounts = {};
    var botKeywords = ['bot', 'spider', 'crawler', 'headless', 'python', 'curl', 'wget', 'scraper', 'slurp', 'fetch', 'facebookexternalhit'];
    rawAnalytics.forEach(function (a) {
      var b = a.browser || 'Unknown';
      var bLower = b.toLowerCase();
      var osLower = (a.os || '').toLowerCase();
      var isBot = false;
      for (var k = 0; k < botKeywords.length; k++) {
        if (bLower.indexOf(botKeywords[k]) !== -1 || osLower.indexOf(botKeywords[k]) !== -1) { isBot = true; break; }
      }
      if (isBot) { botCounts[b] = (botCounts[b] || 0) + 1; }
      else { brCounts[b] = (brCounts[b] || 0) + 1; }
    });

    new Chart(document.getElementById('browserChart'), {
      type: 'pie',
      data: {
        labels: Object.keys(brCounts),
        datasets: [{
          data: Object.values(brCounts),
          backgroundColor: ['#F97316', '#A855F7', '#06B6D4', '#3B82F6', '#EAB308', '#EF4444'],
          borderColor: '#0a0a0c', borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: LEGEND } }
    });

    new Chart(document.getElementById('botChart'), {
      type: 'pie',
      data: {
        labels: Object.keys(botCounts),
        datasets: [{
          data: Object.values(botCounts),
          backgroundColor: ['#4ade80', '#22c55e', '#16a34a', '#15803d', '#166534', '#14532d'],
          borderColor: '#0a0a0c', borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: LEGEND } }
    });
  } catch (e) {
    console.error('Dashboard graphical init error:', e);
  }

  /* ================= 2. Terminal Logic ================= */
  var output = document.getElementById('terminal-output');
  var input = document.getElementById('terminal-input');
  var filesData = ARMINX_DATA.files;

  function print(text, cssClass) {
    var div = document.createElement('div');
    div.className = cssClass || 'text-terminal-green';
    div.innerHTML = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  var matrixInterval = null;
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    if ((e.ctrlKey && (key === 'c' || key === 'x')) || (key === 'c' && matrixInterval)) {
      if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
        print('^C', 'text-white');
        print('System restored.', 'text-tech-cyan');
        input.disabled = false;
        setTimeout(function () { input.focus(); }, 10);
      }
    }
  });

  window.uiDeleteFile = function (filename, elementId) {
    if (!confirm('Delete ' + filename + '?')) return;
    fetch('/arminx/delete/' + encodeURIComponent(filename), {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    }).then(function (res) {
      if (!res.ok) { alert('Failed to delete file (Server returned ' + res.status + ').'); return null; }
      return res.json();
    }).then(function (data) {
      if (!data) return;
      if (data.status === 'success') {
        var el = document.getElementById(elementId);
        if (el) el.remove();
        filesData = filesData.filter(function (f) { return f.name !== filename; });
      } else {
        alert('Failed to delete file: ' + (data.error || 'Unknown error'));
      }
    }).catch(function () { alert('Network error or invalid response.'); });
  };

  // Delegated delete buttons (replaces inline onclick handlers for CSP)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-delete-file]');
    if (btn) window.uiDeleteFile(btn.dataset.deleteFile, btn.dataset.target);
  });

  // File input label (replaces inline onchange handler for CSP)
  var fileInput = document.getElementById('file-upload');
  var fileNameLabel = document.getElementById('file-name');
  if (fileInput && fileNameLabel) {
    fileInput.addEventListener('change', function () {
      fileNameLabel.textContent = fileInput.files[0] ? fileInput.files[0].name : 'Select file...';
    });
  }

  function deleteViaTerminal(filename) {
    print('Attempting to delete ' + filename + '...', 'text-yellow-400');
    fetch('/arminx/delete/' + encodeURIComponent(filename), {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    }).then(function (res) {
      if (!res.ok) { print('Server error: ' + res.status, 'text-red-500'); return null; }
      return res.json();
    }).then(function (data) {
      if (!data) return;
      if (data.status === 'success') {
        print('Successfully deleted ' + filename, 'text-tech-cyan');
        filesData = filesData.filter(function (f) { return f.name !== filename; });
        var domItem = document.querySelector('div[data-filename="' + filename.replace(/"/g, '\\"') + '"]');
        if (domItem) domItem.remove();
      } else {
        print('Failed to delete ' + filename + ': ' + (data.error || 'Unknown error'), 'text-red-500');
      }
    }).catch(function () { print('Network error during deletion.', 'text-red-500'); });
  }

  function processCommand(cmdStr) {
    var args = cmdStr.trim().split(/\s+/);
    var cmd = args[0].toLowerCase();

    if (!cmd) return;

    switch (cmd) {
      case 'help':
        print('Available commands:');
        print('  audiences   - Display recent visitors list');
        print('  clear       - Clear terminal output');
        print('  exit        - Terminate session and return to Root');
        print('  files ls    - List uploaded files');
        print('  files rm    - Delete a file (Usage: files rm <filename>)');
        print('  home        - Return to the Access Protocol (Root)');
        print('  links       - Browse system directory links');
        print('  matrix      - Enter the construct');
        print('  ping        - Packet internet groper');
        print('  stats       - Display overall analytics data');
        print('  sudo        - Execute a command as another user');
        print('  whoami      - Print effective user id');
        break;
      case 'stats': {
        var uniqueDev = new Set(rawAnalytics.map(function (a) { return a.device_type + a.os; })).size;
        print('--- OVERALL STATISTICS ---', 'text-tech-cyan');
        print('Total Page Views : ' + rawAnalytics.length);
        print('Unique Devices   : ' + uniqueDev);
        print('Top Country      : ' + topCountry);
        print('--------------------------', 'text-tech-cyan');
        break;
      }
      case 'audiences': {
        print('--- RECENT AUDIENCES ---', 'text-tech-cyan');
        var recent = rawAnalytics.slice().reverse().slice(0, 15);
        if (recent.length === 0) print('No audience data.');
        recent.forEach(function (r) {
          print('[' + r.date + '] ' + r.device_type + '/' + r.os + ' from ' + r.country + ' -> ' + r.path);
        });
        print('------------------------', 'text-tech-cyan');
        break;
      }
      case 'files':
        if (args[1] === 'ls') {
          print('--- LOCAL FILE SYSTEM ---', 'text-tech-cyan');
          if (filesData.length === 0) print('No files found.');
          filesData.forEach(function (f) {
            print(f.name.padEnd(20) + ' | ' + f.size + ' bytes | ' + f.date);
          });
          print('-------------------------', 'text-tech-cyan');
        } else if (args[1] === 'rm' && args[2]) {
          deleteViaTerminal(args.slice(2).join(' '));
        } else {
          print("Invalid files command. Use 'files ls' or 'files rm <filename>'", 'text-red-500');
        }
        break;
      case 'clear':
        output.innerHTML = '';
        break;
      case 'home':
      case 'exit':
        print('Redirecting to Access Protocol (Root)...', 'text-tech-cyan');
        setTimeout(function () { window.location.href = '/'; }, 500);
        break;
      case 'ping': {
        var host = args[1] || '127.0.0.1';
        print('Pinging ' + host + '...');
        input.disabled = true;
        fetch('/arminx/api/ping?host=' + encodeURIComponent(host))
          .then(function (res) {
            if (!res.ok) {
              return res.text().then(function (text) {
                print(text, 'text-red-500');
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
                var chunk = decoder.decode(result.value, { stream: true });
                chunk.split('\n').forEach(function (line) {
                  if (line.trim() !== '') print(line, 'text-tech-cyan');
                });
                return readChunk();
              });
            }
            return readChunk();
          })
          .catch(function () {
            print('Request failed.', 'text-red-500');
            input.disabled = false;
            setTimeout(function () { input.focus(); }, 10);
          });
        break;
      }
      case 'whoami':
        print('Fetching identity protocols...');
        input.disabled = true;
        fetch('/arminx/api/whoami')
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (data.ip) {
              print('Network Identity IP: ' + data.ip, 'text-tech-cyan');
              print('[LOGGED to secure backend matrix]', 'text-terminal-green/50 text-xs');
            } else {
              print('ARMINX_ROOT_USER_' + Math.floor(100 + Math.random() * 900), 'text-tech-cyan');
            }
            input.disabled = false;
            setTimeout(function () { input.focus(); }, 10);
          })
          .catch(function () {
            print('ARMINX_ROOT_USER_' + Math.floor(100 + Math.random() * 900), 'text-tech-cyan');
            input.disabled = false;
            setTimeout(function () { input.focus(); }, 10);
          });
        break;
      case 'sudo': {
        var sudoTrolls = [
          '[ERROR] User is not in the sudoers file. This incident will be reported to Santa.',
          '[ERROR] Nice try. My firewalls are laughing at you.',
          '[ERROR] Initiating self-destruct sequence in 3... 2... 1... Just kidding.',
          '[ERROR] Access Denied. Have you tried asking nicely?',
          '[ERROR] Sudo privileges revoked due to excessive keyboard smashing.',
          '[ERROR] What do you think this is, Linux? Oh wait... still denied.',
          "[ERROR] I can't let you do that, Dave.",
          "[ERROR] Trust me, you don't want these permissions."
        ];
        var r;
        do { r = Math.floor(Math.random() * sudoTrolls.length); } while (sudoTrolls.length > 1 && r === processCommand.lastSudoTroll);
        processCommand.lastSudoTroll = r;
        print(sudoTrolls[r], 'text-red-500');
        break;
      }
      case 'matrix':
        input.disabled = true;
        print('Press Ctrl+C/Ctrl+X or SHAKE DEVICE to exit...', 'text-yellow-400');
        matrixInterval = setInterval(function () {
          var str = '';
          for (var j = 0; j < 30; j++) {
            str += String.fromCharCode(33 + Math.random() * 94) + ' ';
          }
          print(str, 'text-terminal-green opacity-50');
        }, 50);
        break;
      case 'links': {
        var category = args[1] ? args[1].toLowerCase() : null;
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
          print('Link Categories:', 'text-tech-cyan');
          print('  links social    - Social media profiles');
          print('  links projects  - Ongoing and completed projects');
          print('  links webapp    - Internal web application routes');
          print('  links contact   - Contact information');
        } else if (categories[category]) {
          print('--- ' + category.toUpperCase() + ' LINKS ---', 'text-tech-cyan');
          categories[category].forEach(function (l) { print(l); });
        } else {
          print('Category not found: ' + category, 'text-red-500');
          print('Available: social, projects, webapp, contact');
        }
        break;
      }
      default:
        print('Command not found: ' + cmd, 'text-red-500');
    }
  }

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var val = input.value;
      print('> ' + val);
      processCommand(val);
      input.value = '';
    }
  });

  // Focus terminal on click
  var terminalWrapper = document.getElementById('terminal-wrapper');
  if (terminalWrapper) {
    terminalWrapper.addEventListener('click', function () {
      input.focus();
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission().catch(console.error);
      }
    });
  }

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
          print('SHAKE DETECTED', 'text-white');
          print('System restored.', 'text-tech-cyan');
          input.disabled = false;
          setTimeout(function () { input.focus(); }, 10);
        }
        lastTime = currTime;
        lastX = current.x;
        lastY = current.y;
        lastZ = current.z;
      }
    }, false);
  }
})();
