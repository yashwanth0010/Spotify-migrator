using BackendServiceYT.Models;

namespace BackendServiceYT.Services
{
    /// <summary>
    /// This interface defines the contract for a service that searches for music videos on YouTube using yt-dlp and downloads that music to local system drive.
    /// </summary>
    public interface IMusicDownloadService
    {
        Task<string> DownloadFirstAsync(MusicName musicName, CancellationToken cancellationToken = default);
    }
}
