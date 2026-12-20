namespace BackendServiceYT.Configuration;

public sealed class YouTubeOptions
{
    public const string SectionName = "YouTube";

    public string ExecutablePath { get; set; } = "/snap/bin/yt-dlp";
    public string DownloadDirectory { get; set; } = "/home/yash/audioFiles";
}
