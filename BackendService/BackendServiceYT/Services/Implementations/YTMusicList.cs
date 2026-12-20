using BackendServiceYT.Models;
using System.Diagnostics;
using BackendServiceYT.Configuration;
using Microsoft.Extensions.Options;
using BackendServiceYT.Services;
namespace BackendServiceYT.Services.Implementations
{
    /// <summary>
    /// This class contains methods related to Get Music infos.
    /// </summary>
    public class YTMusicList(IOptions<YouTubeOptions> options) : IYTMusicList
    {
        /// <summary>
        /// This method is used to search youtube urls of music searched. Returns List of urls.
        /// </summary>
        /// <param name="musicName"></param>
        /// <returns></returns>
        /// <exception cref="InvalidOperationException"></exception>
        /// <exception cref="Exception"></exception>
        public async Task<List<VideoURL>> SearchAsync(MusicName musicName)
        {
            var startInfo = new ProcessStartInfo
            {
                FileName = options.Value.ExecutablePath,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            startInfo.ArgumentList.Add("--flat-playlist");
            startInfo.ArgumentList.Add("--print");
            startInfo.ArgumentList.Add("webpage_url");
            startInfo.ArgumentList.Add($"ytsearch3:{musicName.Name}");

            using var process = Process.Start(startInfo) ?? throw new InvalidOperationException("Unable to start yt-dlp");
            var outputTask = process.StandardOutput.ReadToEndAsync();
            var errorTask = process.StandardError.ReadToEndAsync();
            await process.WaitForExitAsync();
            var output = await outputTask;
            var error = await errorTask;
            if (process.ExitCode != 0)
            {
                throw new Exception($"Command execution failed: {error}");
            }
            var urls = output.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries)
                             .Select(url => new VideoURL { Url = url.Trim() })
                             .ToList();
            return urls;
        }
    }
}
