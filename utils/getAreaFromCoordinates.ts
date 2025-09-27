export const getAreaNameFromCoords = async (
  latitude: number,
  longitude: number
): Promise<string> => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    const data = await res.json();

    return (
      data.address?.suburb ||
      data.address?.neighbourhood ||
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.display_name ||
      "Unknown Area"
    );
  } catch (error) {
    console.error("Error in getAreaNameFromCoords:", error);
    return "Unknown Area";
  }
};
