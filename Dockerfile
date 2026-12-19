FROM --platform=$BUILDPLATFORM node:22-bookworm-slim AS client
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g "$(node -p "require('./package.json').packageManager.split('+')[0]")" \
    && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
ARG REVISION=local
RUN printf '%s\n' "$REVISION" > dist/version.txt

FROM --platform=$BUILDPLATFORM golang:1.26-alpine AS server
WORKDIR /build
COPY server/main.go .
ARG TARGETOS TARGETARCH
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -trimpath -ldflags="-s -w" -o /server main.go

FROM scratch
COPY --from=server /server /server
COPY --from=client /app/dist/ /site/
USER 65532:65532
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD ["/server", "-healthcheck"]
ENTRYPOINT ["/server"]
