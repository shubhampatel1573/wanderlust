mapboxgl.accessToken = mapToken;
const map = new mapboxgl.Map({
    container: 'map', // container ID
    style: 'mapbox://styles/mapbox/streets-v12',
    center: listing.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
    zoom: 9 // starting zoom
});

console.log(listing.geometry.coordinates)
// we cannot use directly because public
const marker1 = new mapboxgl.Marker({ color: "#ff385c" })
    .setLngLat(listing.geometry.coordinates) // Listing.geometry.coordinate
    .setPopup(new mapboxgl.Popup({offset: 25})
    .setHTML(`<h5>${listing.location}</h5><p>Exact Location provided after booking</p>`))
    .addTo(map)
  