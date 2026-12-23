import html
import os
import urllib.parse
from email.parser import BytesParser
from email.policy import default
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "0.0.0.0"
PORT = 5000
UPLOAD_DIR = os.path.expanduser("~/vmapp/uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def safe_path(filename: str) -> str:
    base = os.path.basename(filename).strip()
    return os.path.join(UPLOAD_DIR, base)


def render_page() -> bytes:
    items = []
    for name in sorted(os.listdir(UPLOAD_DIR)):
        full = os.path.join(UPLOAD_DIR, name)
        if os.path.isfile(full):
            size = os.path.getsize(full)
            href = "/files/" + urllib.parse.quote(name)
            items.append(
                f'<li><a href="{href}">{html.escape(name)}</a> ({size} bytes)</li>'
            )
    list_html = "\n".join(items) if items else "<li>No files uploaded yet.</li>"
    page = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Upload File from Windows to Linux VM</title>
  <style>
    body {{ font-family: Arial, sans-serif; max-width: 680px; margin: 40px auto; }}
    input[type="file"] {{ margin-right: 12px; }}
  </style>
</head>
<body>
  <h2>Upload File from Windows to Linux VM</h2>
  <form action="/upload" method="POST" enctype="multipart/form-data">
    <input type="file" name="file" required />
    <button type="submit">Upload to Linux</button>
  </form>
  <h3>Files in Linux (<code>~/vmapp/uploads</code>)</h3>
  <ul>
    {list_html}
  </ul>
</body>
</html>"""
    return page.encode("utf-8")


class FileTransferHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/":
            body = render_page()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path.startswith("/files/"):
            name = urllib.parse.unquote(self.path[len("/files/"):])
            target = safe_path(name)
            if not os.path.isfile(target):
                self.send_error(404, "File not found")
                return
            with open(target, "rb") as fp:
                data = fp.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        self.send_error(404, "Not found")

    def do_POST(self):
        if self.path != "/upload":
            self.send_error(404, "Not found")
            return

        content_type = self.headers.get("Content-Type", "")
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length)

        header_block = f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8")
        msg = BytesParser(policy=default).parsebytes(header_block + raw_body)

        saved = False
        if msg.is_multipart():
            for part in msg.iter_parts():
                if part.get_param("name", header="content-disposition") == "file":
                    filename = part.get_filename()
                    if filename:
                        dest = safe_path(filename)
                        payload = part.get_payload(decode=True) or b""
                        with open(dest, "wb") as out:
                            out.write(payload)
                        saved = True
                        break

        if not saved:
            self.send_error(400, "No file selected")
            return

        self.send_response(303)
        self.send_header("Location", "/")
        self.end_headers()


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), FileTransferHandler)
    print(f"Serving file transfer app on http://{HOST}:{PORT}")
    print(f"Saving files to: {UPLOAD_DIR}")
    server.serve_forever()
