import html
import subprocess
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "0.0.0.0"
PORT = 5000


def render_page(cmd="", output=""):
    safe_cmd = html.escape(cmd)
    safe_out = html.escape(output)
    page = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Run Linux Commands on VM</title>
  <style>
    body {{ font-family: Arial, sans-serif; margin: 24px; }}
    input[type="text"] {{ width: 75%; padding: 6px; }}
    button {{ padding: 6px 12px; }}
    pre {{ background: #000; color: #0f0; padding: 14px; min-height: 120px; }}
  </style>
</head>
<body>
  <h2>Run Linux Commands on VM</h2>
  <form action="/run" method="POST">
    <input type="text" name="cmd" value="{safe_cmd}" placeholder="Enter Linux command" />
    <button type="submit">Run in Linux</button>
  </form>
  <h3>Output</h3>
  <pre>{safe_out}</pre>
</body>
</html>"""
    return page.encode("utf-8")


class CommandHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = render_page()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/run":
            self.send_error(404, "Not found")
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        params = urllib.parse.parse_qs(raw)
        cmd = params.get("cmd", [""])[0].strip()

        if not cmd:
            output = "No command entered."
        else:
            try:
                proc = subprocess.run(
                    cmd,
                    shell=True,
                    capture_output=True,
                    text=True,
                    timeout=15,
                )
                output = (proc.stdout or "") + (proc.stderr or "")
                if not output:
                    output = f"(Command finished with exit code {proc.returncode} and no output)"
            except subprocess.TimeoutExpired:
                output = "Command timed out after 15 seconds."
            except Exception as exc:
                output = f"Error: {exc}"

        body = render_page(cmd=cmd, output=output)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), CommandHandler)
    print(f"Command runner listening on http://{HOST}:{PORT}")
    server.serve_forever()
