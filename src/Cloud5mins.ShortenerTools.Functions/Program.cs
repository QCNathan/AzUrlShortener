using Cloud5mins.ShortenerTools.Core.Domain;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Cloud5mins.ShortenerTools
{
    public class Program
    {
        public static void Main()
        {
            var host = new HostBuilder()
                .ConfigureFunctionsWorkerDefaults()
                .ConfigureServices((context, services) =>
                {
                    services.AddSingleton(options =>
                    {
                        var settings = new ShortenerSettings();
                        context.Configuration.Bind(settings);
                        return settings;
                    });
                })
                .Build();

            host.Run();
        }
    }
}