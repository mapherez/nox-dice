package main

import (
	"io/fs"
	"log"
	"net/http"
	"os"
	"path"
	"strconv"
	"strings"
	"time"
)

func brotli(header string) bool {
	for item := range strings.SplitSeq(header, ",") {
		name, params, _ := strings.Cut(strings.TrimSpace(item), ";")
		if strings.EqualFold(strings.TrimSpace(name), "br") {
			if params == "" {
				return true
			}
			q, err := strconv.ParseFloat(strings.TrimPrefix(strings.TrimSpace(params), "q="), 64)
			return err == nil && q > 0 && q <= 1
		}
	}
	return false
}

func serve(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("Cross-Origin-Opener-Policy", "same-origin")
	h.Set("Cross-Origin-Embedder-Policy", "require-corp")
	h.Set("Cross-Origin-Resource-Policy", "cross-origin")
	h.Set("Cache-Control", "no-cache, no-transform")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Vary", "Accept-Encoding")
	name := strings.TrimPrefix(r.URL.Path, "/")
	if name == "" {
		name = "index.html"
	}
	if !fs.ValidPath(name) || name == "." || name == "_headers" || strings.HasSuffix(name, ".br") || strings.Contains("/"+name, "/.") {
		http.NotFound(w, r)
		return
	}
	file := "/site/" + name
	if r.Header.Get("Range") == "" && brotli(r.Header.Get("Accept-Encoding")) {
		if _, err := os.Stat(file + ".br"); err == nil {
			file += ".br"
			h.Set("Content-Encoding", "br")
		}
	}
	f, err := os.Open(file)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	info, err := f.Stat()
	if err != nil || !info.Mode().IsRegular() {
		http.NotFound(w, r)
		return
	}
	mime := map[string]string{
		".png":         "image/png",
		".svg":         "image/svg+xml",
		".webmanifest": "application/manifest+json",
		".js":          "text/javascript",
		".css":         "text/css",
		".mp3":         "audio/mpeg",
		".wav":         "audio/wav",
		".ttf":         "font/ttf",
		".webp":        "image/webp",
		".glb":         "model/gltf-binary",
		".html":        "text/html; charset=utf-8",
		".json":        "application/json",
		".txt":         "text/plain",
	}[path.Ext(name)]
	if mime == "" {
		mime = "application/octet-stream"
	}
	h.Set("Content-Type", mime)
	http.ServeContent(w, r, name, info.ModTime(), f)
}
func main() {
	if len(os.Args) == 2 && os.Args[1] == "-healthcheck" {
		client := http.Client{Timeout: 3 * time.Second}
		resp, err := client.Head("http://127.0.0.1:8080/")
		if err != nil {
			log.Fatal(err)
		}
		resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			log.Fatal(resp.Status)
		}
		return
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /", serve)
	s := http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 60 * time.Second}
	log.Fatal(s.ListenAndServe())
}
