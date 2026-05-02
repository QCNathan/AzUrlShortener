using System;
using System.Net;
using System.Net.Sockets;

namespace Cloud5mins.ShortenerTools.Core.Domain
{
    public static class UrlValidationHelper
    {
        private static readonly string[] AllowedSchemes = { "http", "https" };

        private static readonly string[] BlockedHostnames = {
            "localhost",
            "169.254.169.254",      // Azure / AWS IMDS
            "metadata.google.internal",
            "100.100.100.200",      // Alibaba Cloud metadata
        };

        /// <summary>
        /// Returns true when the URL is safe to store and redirect to.
        /// Rejects non-http(s) schemes and SSRF-reachable hosts.
        /// </summary>
        public static bool IsValidRedirectUrl(string url, out string reason)
        {
            reason = null;

            if (string.IsNullOrWhiteSpace(url))
            {
                reason = "URL cannot be empty.";
                return false;
            }

            if (!Uri.TryCreate(url, UriKind.Absolute, out Uri parsedUri))
            {
                reason = "URL is not a valid absolute URI.";
                return false;
            }

            if (!Array.Exists(AllowedSchemes, s => s.Equals(parsedUri.Scheme, StringComparison.OrdinalIgnoreCase)))
            {
                reason = $"URL scheme '{parsedUri.Scheme}' is not allowed. Only 'https' and 'http' are permitted.";
                return false;
            }

            var host = parsedUri.Host.ToLowerInvariant();

            foreach (var blocked in BlockedHostnames)
            {
                if (host == blocked || host.EndsWith("." + blocked, StringComparison.Ordinal))
                {
                    reason = "URL targets a restricted host.";
                    return false;
                }
            }

            if (IPAddress.TryParse(host, out IPAddress ip))
            {
                if (IPAddress.IsLoopback(ip) || IsPrivateIp(ip))
                {
                    reason = "URL targets a restricted host.";
                    return false;
                }
            }

            return true;
        }

        /// <summary>
        /// Returns true when the vanity string is safe to use as a URL segment and Table RowKey.
        /// Allows only alphanumeric characters, hyphens, and underscores (1–50 chars).
        /// </summary>
        public static bool IsValidVanity(string vanity, out string reason)
        {
            reason = null;

            if (string.IsNullOrWhiteSpace(vanity))
            {
                reason = "Vanity cannot be empty.";
                return false;
            }

            if (vanity.Length > 50)
            {
                reason = "Vanity must not exceed 50 characters.";
                return false;
            }

            foreach (char c in vanity)
            {
                if (!char.IsLetterOrDigit(c) && c != '-' && c != '_')
                {
                    reason = "Vanity may only contain letters, digits, hyphens, and underscores.";
                    return false;
                }
            }

            return true;
        }

        private static bool IsPrivateIp(IPAddress ip)
        {
            if (ip.AddressFamily != AddressFamily.InterNetwork)
                return false;

            var b = ip.GetAddressBytes();
            // 10.0.0.0/8
            if (b[0] == 10) return true;
            // 172.16.0.0/12
            if (b[0] == 172 && b[1] >= 16 && b[1] <= 31) return true;
            // 192.168.0.0/16
            if (b[0] == 192 && b[1] == 168) return true;
            // 169.254.0.0/16  link-local / APIPA
            if (b[0] == 169 && b[1] == 254) return true;
            return false;
        }
    }
}
