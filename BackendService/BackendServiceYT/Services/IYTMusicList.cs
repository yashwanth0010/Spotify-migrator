using BackendServiceYT.Models;

namespace BackendServiceYT.Services
{
    /// <summary>
    /// This interface defines the contract for a service that searches for music videos on YouTube using yt-dlp and returns a list of video URLs.
    /// </summary>
    public interface IYTMusicList
    {
        Task<List<VideoURL>> SearchAsync(MusicName musicName);
    }
}
