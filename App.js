import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const API_KEY = 'DEIN_API_KEY_HIER';

export default function App() {
  const [location, setLocation] = useState(null);
  const [stations, setStations] = useState([]);

  useEffect(() => {
    const requestLocationPermission = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
      }
      Geolocation.getCurrentPosition(
        pos => {
          const { latitude, longitude } = pos.coords;
          setLocation({ latitude, longitude });
          fetchStations(latitude, longitude);
        },
        err => console.warn(err.message),
        { enableHighAccuracy: true }
      );
    };

    requestLocationPermission();
  }, []);

  const fetchStations = async (lat, lng) => {
    try {
      const url = `https://creativecommons.tankerkoenig.de/json/list.php?lat=${lat}&lng=${lng}&rad=5&sort=price&type=all&apikey=${API_KEY}`;
      const response = await axios.get(url);
      if (response.data.ok) {
        setStations(response.data.stations);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          {stations.map((station, index) => (
            <Marker
              key={index}
              coordinate={{ latitude: station.lat, longitude: station.lng }}
              title={station.name}
              description={`Preis: ${station.price} €`}
            />
          ))}
        </MapView>
      )}
      {!location && <Text>Standort wird geladen...</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
