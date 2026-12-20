namespace BackendServiceYT.Models
{
    /// <summary>
    /// This class represents a video URL that is fetched from yt-dlp and needs to be downloaded.
    /// </summary>
    public class VideoURL
    {
        public string Url { get; set; } = string.Empty;
    }
}
