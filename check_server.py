import urllib.request
try:
    print("Testing connection to http://127.0.0.1:8000/ ...")
    response = urllib.request.urlopen("http://127.0.0.1:8000/", timeout=5)
    print("Status code:", response.getcode())
    print("Headers:\n", response.info())
    html = response.read().decode('utf-8')
    print("HTML length:", len(html))
    print("First 200 chars of HTML:\n", html[:200])
except Exception as e:
    print("Error connecting to server:", e)
