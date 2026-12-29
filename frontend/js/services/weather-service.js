/*
 * WeatherService – the external API feature.
 * Note: we call OUR backend, which calls Open-Meteo (timeouts, logging, errors handled there).
 */
const WeatherService = {
    forecast: function (city, days, onSuccess, onError) {
        RestClient.get("weather/forecast?city=" + encodeURIComponent(city) + "&days=" + days, onSuccess, onError);
    }
};
