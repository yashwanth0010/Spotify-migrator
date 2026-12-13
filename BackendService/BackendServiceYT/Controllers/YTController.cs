using BackendServiceYT.Models;
using BackendServiceYT.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using System.Threading.Tasks;

namespace BackendServiceYT.Controllers
{
    /// <summary>
    /// This controller provides methods to search and download music and display date(for testing purpose).
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class YTController : ControllerBase
    {
        private readonly IYTMusicList _ymusicList;
        private readonly IMusicDownloadService _musicDownloadService;

        public YTController(IYTMusicList ymusicList, IMusicDownloadService musicDownloadService)
        {
            _ymusicList = ymusicList;
            _musicDownloadService = musicDownloadService;
        }

        /// <summary>
        /// This method is used to display local system time.
        /// </summary>
        /// <returns></returns>
        [HttpGet("date")]
        public async Task<IActionResult> GetDateAsync()
        {
            var startInfo = new ProcessStartInfo
            {
                FileName = "/usr/bin/date",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            using var process = Process.Start(startInfo)!;

            var outputTask = process.StandardOutput.ReadToEndAsync();
            var errorTask = process.StandardError.ReadToEndAsync();

            await process.WaitForExitAsync();

            var output = await outputTask;
            var error = await errorTask;

            if (process.ExitCode != 0)
            {
                return StatusCode(500, "Command execution failed");
            }
            return Ok(new
            {
                output = output.Trim()
            });
        }

        /// <summary>
        /// This method is used to search for youtube urls of music. Parameter is music name. Returns JSON Shaped List of URLs.
        /// </summary>
        /// <param name="q"></param>
        /// <returns></returns>
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string q)
        {
            MusicName musicName = new MusicName { Name = q };
            if (string.IsNullOrWhiteSpace(musicName.Name) || musicName.Name.Length > 200)
            {
                return BadRequest("Invalid search query");
            }
            try
            {
                var results = await _ymusicList.SearchAsync(musicName);

                return Ok(results);
            }
            catch (TimeoutException)
            {
                return StatusCode(504, "YouTube search timed out");
            }
            catch (Exception)
            {
                return StatusCode(502, "YouTube search failed");
            }
        }

        /// <summary>
        /// This method is ised to download music to Local system drive. Parameter is music name. Returns filename if success.
        /// </summary>
        /// <param name="q"></param>
        /// <returns></returns>
        [HttpPost("local")]
        public async Task<IActionResult> DownloadLocal([FromQuery] string q)
        {
            MusicName musicName = new MusicName { Name = q };
            if (string.IsNullOrWhiteSpace(musicName.Name) || musicName.Name.Length > 200)
                return BadRequest("Invalid search query");

            string filePath = await _musicDownloadService.DownloadFirstAsync(musicName);

            return Ok(new
            {
                message = "Download successful",
                fileName = Path.GetFileName(filePath),
                size = new FileInfo(filePath).Length
            });
        }
    }
}