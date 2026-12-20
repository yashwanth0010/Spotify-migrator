FROM mcr.microsoft.com/dotnet/sdk:10.0-noble AS build
WORKDIR /src

COPY BackendServiceYT.csproj ./
RUN dotnet restore BackendServiceYT.csproj
COPY . .
RUN dotnet publish BackendServiceYT.csproj --no-restore -c Release -o /out /p:UseAppHost=false

FROM denoland/deno:bin-2.9.9 AS deno

FROM mcr.microsoft.com/dotnet/aspnet:10.0-noble
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl ffmpeg python3 \
    && rm -rf /var/lib/apt/lists/*

# The upstream Unix executable includes yt-dlp's JavaScript challenge scripts.
# The release checksum is published by yt-dlp on its official GitHub release.
ADD --checksum=sha256:64dc23fcd1838b1c085d20b4e60c63add7d8847f93348f58f28dc91ddf9a07cf https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.12/yt-dlp /usr/local/bin/yt-dlp
COPY --from=deno /deno /usr/local/bin/deno
RUN chmod 0755 /usr/local/bin/yt-dlp \
    && yt-dlp --version \
    && deno --version \
    && ffmpeg -version >/dev/null \
    && mkdir -p /home/yash/audioFiles \
    && chown -R app:app /home/yash

COPY --from=build --chown=app:app /out ./
ENV ASPNETCORE_HTTP_PORTS=8080 \
    ASPNETCORE_ENVIRONMENT=Production \
    HOME=/home/yash \
    YouTube__ExecutablePath=/usr/local/bin/yt-dlp \
    YouTube__DownloadDirectory=/home/yash/audioFiles

USER app
EXPOSE 8080
ENTRYPOINT ["dotnet", "BackendServiceYT.dll"]
