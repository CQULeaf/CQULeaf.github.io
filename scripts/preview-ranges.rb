# Loaded only by dev.sh. WEBrick 1.9.2 treats a matching If-Range as a
# cache hit (304). A player seeking in a video needs the requested bytes.
require "webrick"

module PreviewMediaRanges
  def not_modified?(request, response, mtime, etag)
    validator = request["if-range"]
    if validator && request["range"] && @local_path.match?(/\.(mp4|webm|pdf)\z/i)
      request.header.delete("if-range")
      # A stale validator requires the entire representation (RFC 9110 §13.1.5).
      request.header.delete("range") unless [etag, %("#{etag}"), mtime.httpdate].include?(validator)
    end
    super
  end
end

WEBrick::HTTPServlet::DefaultFileHandler.prepend(PreviewMediaRanges)
