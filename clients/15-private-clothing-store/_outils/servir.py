# -*- coding: utf-8 -*-
"""Serveur local du catalogue PRIVATE avec les adresses propres de Cloudflare Pages (/devis sert devis.html).
    python _outils/servir.py [port]      (8797 par défaut)"""
import http.server, os, sys
ICI = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")
class Gestion(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ICI, **k)
    def translate_path(self, path):
        p = super().translate_path(path)
        if not os.path.exists(p) and os.path.exists(p + ".html"): return p + ".html"
        return p
    def log_message(self, *a): pass
    protocol_version = "HTTP/1.1"; timeout = 30 # connexions gardées ouvertes, comme chez Cloudflare
class Serveur(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True # la file de 5 par défaut refusait des fichiers : une paire « bloquée » 9 s qui n'était pas la faute du site
Serveur(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8797), Gestion).serve_forever()
