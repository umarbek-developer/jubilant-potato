import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Analytics Page
const AnalyticsPage = () => {
  // Sample data for the past 7 days
  const labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

  const temperatureData = {
    labels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: [22, 23, 21, 24, 23, 22, 25],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const humidityData = {
    labels,
    datasets: [
      {
        label: 'Humidity (%)',
        data: [60, 62, 58, 65, 63, 61, 67],
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const powerUsageData = {
    labels,
    datasets: [
      {
        label: 'Power Usage (kWh)',
        data: [15, 18, 14, 20, 17, 16, 22],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const airQualityData = {
    labels,
    datasets: [
      {
        label: 'Air Quality (AQI)',
        data: [3, 2, 3, 4, 3, 2, 4], // Assuming AQI from 1-5 (Good to Very Poor)
        borderColor: 'rgb(153, 102, 255)',
        backgroundColor: 'rgba(153, 102, 255, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          boxWidth: 10,
          font: {
            size: 11
          }
        }
      },
      title: {
        display: true,
        text: 'Historical Trend',
        font: {
          size: 14
        }
      },
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 10
          }
        }
      },
      y: {
        ticks: {
          font: {
            size: 10
          }
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Analytics & Reports</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Energy Consumption</h3>
          <div className="space-y-4">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, idx) => (
              <div key={day}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">{day}</span>
                  <span className="text-sm text-gray-600">{(300 + idx * 50)}W</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full"
                    style={{ width: `${50 + idx * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Device Activity</h3>
          <div className="space-y-3">
            {[
              { device: 'Smart Lights', usage: '8h 23m', color: 'yellow' },
              { device: 'Thermostat', usage: '24h 00m', color: 'blue' },
              { device: 'Security Cameras', usage: '24h 00m', color: 'red' },
              { device: 'Smart Lock', usage: '12 events', color: 'green' }
            ].map(item => (
              <div key={item.device} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">{item.device}</span>
                <span className={`text-${item.color}-600 font-semibold`}>{item.usage}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Usage History Trends */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-3">Usage History Trends</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2 text-gray-700">Temperature</h4>
            <div className="relative h-40">
              <Line options={chartOptions} data={temperatureData} />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2 text-gray-700">Humidity</h4>
            <div className="relative h-40">
              <Line options={chartOptions} data={humidityData} />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2 text-gray-700">Power Usage</h4>
            <div className="relative h-40">
              <Line options={chartOptions} data={powerUsageData} />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2 text-gray-700">Air Quality</h4>
            <div className="relative h-40">
              <Line options={chartOptions} data={airQualityData} />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsPage;
