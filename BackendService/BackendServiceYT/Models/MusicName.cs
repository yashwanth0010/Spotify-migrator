namespace BackendServiceYT.Models
{
    /// <summary>
    ///   This class represents a music name that needs to be downloaded.
    /// </summary>
    public class MusicName
    {
        public const int MaxLength = 200;

        public string Name { get; set; } = string.Empty;
    }
}
