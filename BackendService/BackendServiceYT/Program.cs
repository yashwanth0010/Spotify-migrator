using BackendServiceYT.Authentication;
using BackendServiceYT.Configuration;
using BackendServiceYT.Services;
using BackendServiceYT.Services.Implementations;
using Microsoft.AspNetCore.Authorization;

// Load environment variables before ASP.NET Core builds its configuration.
if (File.Exists(".env"))
{
    DotNetEnv.Env.Load();
}

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.Configure<YouTubeOptions>(builder.Configuration.GetSection(YouTubeOptions.SectionName));
builder.Services.AddSingleton<IYTMusicList, YTMusicList>();
builder.Services.AddSingleton<IMusicDownloadService, MusicDownloadService>();

builder.Services.AddAuthentication(BackendServiceAuthenticationOptions.SchemeName)
    .AddScheme<BackendServiceAuthenticationOptions, BackendServiceAuthenticationHandler>(
        BackendServiceAuthenticationOptions.SchemeName,
        options => options.ApiKey = builder.Configuration[BackendServiceAuthenticationOptions.ConfigurationKey]
            ?? string.Empty);

builder.Services.AddOptions<BackendServiceAuthenticationOptions>(BackendServiceAuthenticationOptions.SchemeName)
    .Validate(options => BackendServiceAuthenticationOptions.IsValidKey(options.ApiKey),
        BackendServiceAuthenticationOptions.InvalidKeyMessage)
    .ValidateOnStart();

builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());


var app = builder.Build();

app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();
app.Run();
