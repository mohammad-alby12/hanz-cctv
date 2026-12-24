export type StreamType = "youtube" | "mjpeg" | "hls" | "image";

export interface Camera {
  id: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  region?: string | null;
  lat: number;
  lng: number;
  category: string;
  streamType: StreamType;
  streamUrl: string;
  source: string;
  sourceUrl: string;
  isOnline: boolean;
  distanceKm?: number;
}

export interface CurrentWeather {
  location: { lat: number; lng: number; timezone: string };
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
    pressure: number;
    cloudCover: number;
    uvIndex: number;
    isDay: boolean;
    weatherCode: number;
  };
  updatedAt: string;
}

export interface HourlyForecast {
  hourly: Array<{
    time: string;
    temperature: number;
    precipitationProbability: number;
    weatherCode: number;
  }>;
}

export interface DailyForecast {
  daily: Array<{
    date: string;
    weatherCode: number;
    tempMax: number;
    tempMin: number;
    precipitationProbability: number;
    sunrise: string;
    sunset: string;
  }>;
}

export interface Place {
  name: string;
  region?: string;
  country?: string;
  lat: number;
  lng: number;
}

export type AppMode = "cameras" | "weather";
