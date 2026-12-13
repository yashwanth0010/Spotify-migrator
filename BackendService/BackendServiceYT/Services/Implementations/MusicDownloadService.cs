using BackendServiceYT.Models;
using BackendServiceYT.Services;
using System.Diagnostics;
namespace BackendServiceYT.Services.Implementations
{
    /// <summary>
    /// This class contains methods used to Download for music.
    /// </summary>
    public class MusicDownloadService : IMusicDownloadService
    {
        /// <summary>
        /// Thi method is used to Download the music searched to local system drive.
        /// </summary>
        /// <param name="musicName"></param>
        /// <returns></returns>
        public async Task<string> DownloadFirstAsync(MusicName musicName)
        {

            string directory = Path.Combine("/home/yash","audioFiles/");
            // Unique filename to avoid concurrent request conflicts
            string id = Guid.NewGuid().ToString();

            string outputTemplate = Path.Combine(directory, $"{id}.%(ext)s");

            string finalPath = Path.Combine(directory, $"{id}.mp3");

            var startInfo = new ProcessStartInfo
            {
                FileName = "/snap/bin/yt-dlp",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            startInfo.ArgumentList.Add("--no-playlist");
            startInfo.ArgumentList.Add("-x");
            startInfo.ArgumentList.Add("--audio-format");
            startInfo.ArgumentList.Add("mp3");
            startInfo.ArgumentList.Add("--audio-quality");
            startInfo.ArgumentList.Add("0");
            startInfo.ArgumentList.Add("-o");
            startInfo.ArgumentList.Add(outputTemplate);
            startInfo.ArgumentList.Add($"ytsearch1:{musicName.Name}");

            try
            {
                using var process = Process.Start(startInfo)
                    ?? throw new Exception("Failed to start yt-dlp");

                var outputTask =
                    process.StandardOutput.ReadToEndAsync();

                var errorTask =
                    process.StandardError.ReadToEndAsync();

                await process.WaitForExitAsync();
                var output = await outputTask;
                var error = await errorTask;

                if (process.ExitCode != 0)
                    throw new Exception(error);
                if (!File.Exists(finalPath))
                    throw new Exception("Audio file not found");

                return finalPath;
            }
            catch
            {
                // Remove incomplete files
                foreach (var file in Directory.GetFiles(directory, $"{id}.*"))
                {
                    File.Delete(file);
                }

                throw;
            }
        }
    }
}
