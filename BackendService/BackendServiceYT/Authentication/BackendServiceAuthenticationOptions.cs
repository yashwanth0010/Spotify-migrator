using Microsoft.AspNetCore.Authentication;

namespace BackendServiceYT.Authentication;

public sealed class BackendServiceAuthenticationOptions : AuthenticationSchemeOptions
{
    public const string SchemeName = "BackendService";
    public const string ConfigurationKey = "YT_SERVICE_API_KEY";
    public const string InvalidKeyMessage = "YT_SERVICE_API_KEY must be a 64-character hexadecimal key.";
    private const int KeyLength = 64;

    public string ApiKey { get; set; } = string.Empty;

    public static bool IsValidKey(string? key) =>
        key is { Length: KeyLength } && key.All(Uri.IsHexDigit);
}
