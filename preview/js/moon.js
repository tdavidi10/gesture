(function () {
  const Mazal = window.Mazal = window.Mazal || {};

  const TAU = Math.PI * 2;
  const DEGREE = Math.PI / 180;
  const MOON_KM = 1737.4;
  const MAP_SIZE = 1024;
  const CHART_SIZE = 512;
  const MAP_FIT = 0.985;
  const SLOPE_RANGE = 0.8;
  const HORIZON_LOW = -0.12;
  const HORIZON_HIGH = 0.48;
  const HALO_REACH = 3;
  const HALO_CORE = 0.13;
  const CRATER_REACH = 1.75;

  const SEAS = [
    [0.36, [-11.4, 7,  -8.6, 7.4, -7.4, 5.8, -6.4, 4.2, -8, 3.4, -9.4, 4.6]],
    [0.36, [-5.6, 12, -4, 13.8, -2, 13.6, -1.8, 12, -3.4, 11.4]],
    [0.53, [-32, 18, -31, 11, -27, 5, -22, 3.6, -16, 5, -12, 5, -9, 9, -9, 14, -9, 18.6, -14, 18, -20, 17.4, -26, 18]],
    [0.62, [7, 18.6, 9.5, 20.6, 13, 18.6, 14, 17, 11, 16.4, 8, 16.6]],
    [0.58, [-6, 29, -3, 30.5, 0, 30, 2.5, 28, 4, 28.5, 5.5, 31, 7.5, 33, 7, 36.5, 5, 39, 2.5, 42, 0, 44.5, -3, 47.5, -6, 44, -7, 36]],
    [0.48, [-41, 13, -36, 13.5, -31, 11.5, -27, 6, -22, 4.5, -17, 6, -13, 4, -11, 8, -7, 7.5, -5.5, 4.5, -7, 1.5, -12, 0.5, -16, 1, -19, -2, -22, -4.4, -29, -4, -40, -5, -41, 4]],
    [0.44, [-12, 17.5, -8, 18.8, -4.5, 20.5, -3.5, 22, -6, 23.5, -8.8, 25.5, -9, 28, -6.5, 29.3, -4.5, 31, -4, 34, -5, 37, -4, 40, -1, 42, -2, 45, -4, 47.5, -7, 49, -11, 49.3, -15, 49.5, -18, 51, -21, 50.3, -24, 48.5, -26, 46.3, -28, 47.6, -31.5, 48.2, -35, 47, -36.5, 44.5, -36, 42, -34, 40.5, -37, 39, -38.5, 36, -40, 34, -43, 33, -46, 31, -47, 28, -46, 25, -47, 21, -44, 17, -40, 14, -36, 13, -33, 14.5, -31, 17, -26, 17.5, -21, 16.5, -16, 17]],
    [0.46, [-75, 53.5, -70, 56, -65, 55.4, -58, 53.6, -50, 55, -45, 55.6, -43.5, 52.4, -45, 50, -49, 48.4, -48.6, 44.6, -47, 41, -45, 37.4, -41.5, 34.6, -38, 33, -37, 28, -38, 22, -37, 14, -39.5, 9.5, -40.5, 4, -39.5, 0, -39, -6, -41, -8.5, -45, -8.6, -49, -9.6, -53, -12.6, -57, -11.4, -58.4, -8, -60.6, -4.4, -64.4, -1, -65.4, 3, -64, 7, -66.8, 9.4, -67, 13, -71, 14, -73.6, 16.6, -73.6, 20.4, -70, 21.6, -69, 24.4, -70.4, 27.4, -73, 30, -78, 31.4, -79, 34, -75.4, 37, -75.6, 42, -78.6, 45.4, -76.6, 49]],
    [0.42, [-63, 0, -63, 8, -65, 14, -62, 19, -56, 21, -50, 18, -44, 16, -42.5, 9, -42.5, 2, -43, -4, -50, -6, -57, -6]],
    [0.5, [-49, 55.5, -44, 57.4, -38, 58.4, -32, 59, -27, 61.4, -20, 62.4, -12, 62.2, -5, 61.2, 2, 60.4, 8, 59.4, 15, 60, 22, 59.8, 30, 58.4, 36, 56.8, 39, 54.6, 37, 52, 32, 50.6, 27, 51.4, 21, 50.6, 14, 51.4, 9, 50.6, 5, 52.2, 1, 54.4, -4, 57, -9, 57.4, -14, 55.4, -19, 56.4, -25, 57.4, -30, 57.2, -34, 55.2, -41, 54.4, -47, 53.8]],
    [0.53, [21.5, 37, 21, 41, 23, 45.6, 28, 46, 30, 42.4, 33, 40.4, 38, 40, 40, 37, 37, 34, 32.6, 34.4, 28, 36, 25, 36.2]],
    [0.54, [4, 29.5, 7, 28.5, 10, 28, 10, 32, 7, 32, 5, 31.5]],
    [0.50, [-1, 25.5, 1, 25, 3, 26, 3.5, 28, 1, 28.5, -1, 27.5]],
    [0.46, [9, 31.5, 7.5, 28.5, 7.2, 25, 8.5, 22, 11.5, 19.2, 15, 17.2, 19, 16.6, 22.5, 17, 25, 17.5, 28, 18.5, 30, 20.5, 30.8, 23.5, 31, 27, 29.6, 29.6, 28, 32.6, 25.5, 34.6, 22, 36, 18, 37, 14, 37.6, 11.2, 36, 10, 33.8]],
    [0.43, [18, 12.5, 20, 15.2, 23.5, 16.5, 27, 18.5, 30, 18.6, 32.5, 16.8, 35, 17, 36, 20, 38, 22, 40, 19.5, 40.5, 16, 42, 13, 45, 11, 47.5, 9.5, 49.5, 7, 47, 4.5, 43.5, 5.5, 42, 3, 41, 0.6, 37.5, 1, 35.5, 1.6, 33, 2.2, 31, 0.6, 31, -2.6, 29.5, -5, 26.5, -4.2, 24.5, -1.6, 21.5, 0.2, 19.2, 2.4, 18.4, 6, 18.2, 9.5]],
    [0.62, [24.5, -3, 30, -3.5, 30.2, -7.5, 31.5, -10.5, 28.5, -10.5, 26, -8, 23.5, -5.5]],
    [0.49, [31, -11.2, 34.5, -10.4, 38, -11.8, 39.8, -14, 39.8, -18, 38, -20.4, 34.5, -20.6, 33, -22, 31.5, -20.6, 30.4, -17, 29.6, -13.5]],
    [0.42, [43.5, 3.2, 46, 3.6, 48.5, 7.2, 52, 6.6, 55.5, 3.6, 60, 2.4, 63.5, 1.5, 62.5, -2, 61, -5.6, 57.8, -8.4, 57.4, -11.6, 56, -13.6, 52.5, -12.4, 48, -11, 44.6, -9.2, 42.2, -6.6, 41.2, -3, 41.8, 0.4]],
    [0.49, [57.4, -11, 59.4, -16, 57, -19.6, 53.5, -21.4, 50.6, -20.6, 51.4, -17, 54, -14.6]],
    [0.44, [50.2, 17.4, 51, 20.6, 53.8, 22.8, 58, 24, 62, 23.2, 65, 21.4, 67.4, 20, 69, 17.6, 67.4, 15.2, 65, 13.2, 62, 11, 58.4, 10.4, 55, 11.8, 52.4, 14.2]],
    [0.5, [-14, 9, -13.6, 13, -10, 15, -6, 14, -2.5, 14.6, -1.6, 12, -4, 10.6, -6, 8.6, -10, 7.6]],
    [0.46, [-1, 14.6, 2.6, 16.4, 7, 15.6, 9.6, 13, 8, 10.6, 4, 9.6, 0.4, 11]],
    [0.52, [-4.6, -0.6, -4.4, 3, -1, 4, 3, 4.2, 4.6, 2.4, 2.6, 0, -1, -1.4]],
    [0.42, [-27, -4.6, -22, -3.4, -18, -5.6, -16.4, -9.6, -17.4, -13, -22, -14.2, -27, -13.4, -28.6, -10.6]],
    [0.42, [-41, -4, -33, -2, -30.6, -5, -31, -9, -28, -12.4, -26.6, -16, -29, -18.2, -33, -18.8, -36, -20, -38.4, -17.6, -37.4, -13.4, -39.6, -10.6, -43, -8.4]],
    [0.43, [-23, -14, -18, -13, -14.6, -15, -13.6, -10, -13.8, -6, -10.4, -5.6, -9.4, -11, -7, -14.6, -6.4, -18.6, -8, -21.4, -7.2, -25, -9.4, -28, -14, -28.6, -19, -28.6, -22.4, -27.2, -26.4, -28.6, -28.2, -25.6, -27.6, -22.4, -24.6, -20.4, -23, -17.6]],
    [0.38, [-45.4, -21, -42, -19.4, -38, -18.6, -34.4, -19.6, -32.4, -22, -32.6, -25.2, -34.4, -28.2, -38, -30, -42, -29, -45, -26.6, -46, -24]],
    [0.54, [-33, -30.4, -29, -29.8, -24.4, -31, -23, -33, -27, -34.4, -32, -34]],
    [0.46, [74, 56, 78, 58.6, 83, 59, 87, 57.6, 83, 55, 78, 54.6]],
    [0.44, [79, 12, 82, 17, 86, 18, 90, 16, 90, 11, 84, 10.4]],
    [0.44, [81, -3, 83, 3.6, 87, 4.6, 90, 3, 90, -6, 85, -7]],
  ];

  const LAKES = [
    [-9.4, 51.6, 1.6, 0.42], [-68.3, -5.4, 2.6, 0.38], [-74.4, -2, 0.9, 0.4], [-66.8, -16.7, 0.8, 0.36], [-50.1, -13.8, 0.8, 0.36],
    [-55.6, -42.8, 1.7, 0.56], [-52, -45.6, 1, 0.56], [57, 53.8, 1.6, 0.48], [65, 43.4, 1.2, 0.46], [-4, 29.7, 1.2, 0.5],
    [-13.6, -29.8, 1.5, 0.52], [67, 6.4, 2, 0.46], [70.6, 7.6, 1.4, 0.46], [68.6, 8.8, 1, 0.5], [64.5, 1.4, 1.6, 0.46],
    [67.4, 22, 1.5, 0.5], [76, -44, 1.6, 0.52], [79, -38.4, 1.1, 0.52], [75, -48.4, 2.4, 0.56], [85, -35, 2.6, 0.52],
    [84.6, -40, 2, 0.56], [82, -46, 2.2, 0.56], [88, -44, 3, 0.52], [-57.6, -33.6, 0.9, 0.52], [-44, -35.4, 1.6, 0.6],
  ];

  const SHADES = [
    [22, 7, 6.5, 0.76], [27, 15, 4.5, 0.8], [30, 21, 3.4, 0.82], [27, -2, 3.4, 0.84], [36, 12, 3, 0.9], [11, 19.6, 3.2, 0.82], [9, 26, 2.6, 0.86], [14, 36, 3, 0.86],
    [27, 33, 3, 0.86], [28, 1, 4, 0.86], [4, 13, 2.6, 0.84], [-54, 3, 7, 0.86], [-70, 27, 6, 0.84], [-49, 17, 4.5, 0.86],
    [-61, 12, 5, 0.9], [-60, 40, 7, 0.88], [-33, 35, 6, 0.86], [-20, 45, 7, 0.9], [-24, 28, 5, 0.9], [-9, -21, 4, 0.84],
    [-21, -10, 4, 0.88], [-39, -26, 3.4, 0.86], [-41, -21, 2.6, 0.88], [59, 21.6, 3.6, 0.8], [64, 15, 4, 0.8], [54, 14, 3, 0.84], [56, 0, 4.4, 0.84], [50, 3, 3, 0.88],
    [-32, -8, 4, 0.9], [36, -16, 3.4, 0.9], [-10, 6, 2, 0.8], [-3.6, 12.6, 1.6, 0.8], [-45, 6, 5, 0.9], [38, 4, 4, 0.92],
  ];

  const TINTS = [
    [4, 14, 11, 0.36], [-3, 1, 9, 0.4], [13, -3, 8, 0.42], [-15, -9, 9, 0.38], [-33, -27, 7, 0.4], [44, 0, 5, 0.4], [28, 48, 14, 0.42],
    [-11, -43, 15, 0.62], [-11, -43, 7, 0.66], [-11.2, -43.3, 2.7, 0.46], [-4.6, -33, 4.5, 0.62], [8, -44, 14, 0.56], [14, -30, 12, 0.54], [54, -32, 7, 0.62], [-64, -24.5, 5, 0.64],
    [58, 64, 11, 0.7], [-52, 63, 9, 0.66], [16, -10, 3.5, 0.72], [24, -15, 5, 0.72], [19, -5.4, 3, 0.74], [-77, 6, 7, 0.68],
    [1, 23, 3.4, 0.62], [9, 36, 3, 0.66], [47, 14, 3, 0.68], [0, 47, 5, 0.6], [-42, 45, 4, 0.58], [38, 50, 8, 0.42],
    [44, 34, 12, 0.42], [-1, -20, 8, 0.44], [14, 44, 6, 0.42], [72, -16, 9, 0.42], [-62, -42, 10, 0.42], [40, -4, 6, 0.44],
  ];

  const CRATERS = [
    [-14.1, -58.8, 225, 0.45, 0], [-1.9, -9.3, 153, 0.5, 0], [-3.2, -13.7, 111, 0.6, 1], [-1.9, -18.2, 97, 0.7, 1], [4.3, -11.7, 131, 0.5, 0],
    [5.2, -5.1, 144, 0.3, 0], [-4.8, -33.1, 227, 0.3, 0], [1, -33.1, 134, 0.5, 0], [-2.3, -25.5, 115, 0.45, 0], [-1, -28.3, 116, 0.45, 0],
    [6, -41.1, 128, 0.5, 0], [14, -42, 114, 0.55, 0], [-6.3, -50.5, 160, 0.42, 0], [-21.8, -49.6, 150, 0.5, 0], [-20.4, -43.4, 100, 0.4, 0],
    [-21.4, -63.8, 106, 0.55, 0], [-27.5, -60.5, 110, 0.55, 0], [-5.8, -70.6, 114, 0.7, 1], [40.3, -45.4, 200, 0.35, 0], [32.2, -29.7, 88, 0.6, 1],
    [33.2, -21.5, 120, 0.4, 0], [24.1, -13.3, 98, 0.5, 0], [23.4, -18.1, 99, 0.45, 0], [26.3, -11.5, 100, 0.8, 1], [55.7, -29.3, 86, 0.6, 0],
    [54.2, -32.5, 74, 0.6, 1], [60.4, -25.1, 180, 0.6, 1], [61.6, -16.4, 141, 0.4, 0], [61.1, -8.9, 132, 0.8, 1], [60.6, -36, 130, 0.5, 0],
    [47.2, -37.1, 70, 0.7, 0], [43.3, -40.3, 84, 0.6, 0], [42, -42.9, 78, 0.6, 1], [33.8, -54.7, 126, 0.45, 0], [30.9, -50.4, 82, 0.6, 0],
    [38.8, -53.3, 89, 0.6, 0], [30.1, -63.6, 78, 0.5, 0], [16.8, -44.9, 82, 0.5, 0], [13.9, -47.7, 75, 0.5, 0], [9.9, -50.3, 77, 0.5, 0],
    [13.3, -34.2, 88, 0.45, 0], [16.7, -23.7, 98, 0.4, 0], [13.9, -13.8, 62, 0.5, 0], [22.1, -32, 84, 0.45, 0], [23.6, -34.7, 81, 0.45, 0],
    [25.6, -32.9, 70, 0.5, 0], [17.5, -1.9, 51, 0.6, 0], [80.9, -27, 199, 0.55, 0], [79.4, -21.8, 167, 0.5, 0], [-55.3, -44.3, 212, 0.4, 0],
    [-57, -52.7, 114, 0.5, 0], [-60.2, -49.6, 84, 0.3, 0], [-39, -51.9, 100, 0.4, 0], [-50.3, -63.5, 86, 0.6, 1], [-44.8, -63.4, 71, 0.6, 1],
    [-69.1, -66.5, 287, 0.3, 0], [-68.8, -47.5, 91, 0.5, 0], [-40.1, -17.6, 111, 0.6, 1], [-49.2, -21.5, 84, 0.5, 0], [-56.3, -29.2, 87, 0.5, 0],
    [-65.3, -24.7, 87, 0.5, 0], [-68.3, -5.5, 172, 0.4, 0], [-74.6, -3.3, 146, 0.45, 0], [-67.6, 2.2, 115, 0.5, 0], [-66.8, 5.1, 58, 0.7, 0],
    [-22.2, -20.7, 61, 0.8, 1], [-13.5, -29.9, 101, 0.4, 0], [-12.6, -33.8, 79, 0.5, 0], [-17, -6.1, 97, 0.2, 0], [-2.1, -5.7, 41, 0.75, 1],
    [-11.3, 14.5, 59, 0.85, 1], [-4, 29.7, 81, 0.55, 0], [1.2, 33.9, 54, 0.85, 1], [1.5, 30.7, 39, 0.85, 0], [4.6, 40.2, 57, 0.55, 0],
    [17.4, 50.2, 88, 0.75, 0], [16.3, 44.3, 70, 0.75, 0], [39.1, 46.7, 68, 0.65, 0], [44.4, 46.7, 88, 0.65, 1], [29.9, 31.8, 95, 0.5, 0],
    [46, 21.3, 63, 0.7, 1], [9.1, 14.5, 38, 0.8, 1], [16, 16.3, 27, 0.8, 0], [23.7, 15.4, 42, 0.8, 1], [56, 27.7, 125, 0.6, 1],
    [57, 53.9, 123, 0.5, 0], [56.7, 34.5, 85, 0.65, 0], [60.5, 39.2, 125, 0.4, 0], [79, 35.7, 171, 0.4, 0], [46.5, 5.6, 56, 0.6, 1],
    [4.5, 65.4, 156, 0.3, 0], [-3.8, 73.2, 113, 0.4, 0], [-32.4, 72.1, 70, 0.75, 1], [-42, 62, 165, 0.3, 0], [-9.4, 51.6, 100, 0.6, 0],
    [-43.4, 52.6, 39, 0.8, 1], [-13.1, 26.7, 34, 0.85, 1], [-21, 25.8, 30, 0.85, 1], [-29.2, 23.3, 28, 0.85, 1], [-26.6, -0.3, 38, 0.85, 1],
    [-22.8, 3.3, 42, 0.85, 1], [10.5, 4.1, 44, 0.7, 1], [3.6, 4.2, 26, 0.7, 0], [54.3, 61.9, 55, 0.6, 0], [-40.2, 45.7, 40, 0.7, 0],
    [-46.8, 23.7, 40, 0.95, 1], [-38, 8.1, 32, 0.95, 0], [-20.1, 9.6, 96, 1, 1], [-11.2, -43.3, 86, 1, 1], [46.8, 16.1, 28, 1, 0],
    [-63.7, -24.6, 19, 1, 0], [51.6, -31.8, 18, 1, 0], [59, -33.5, 18, 1, 0], [-10.1, 73.4, 50, 1, 1], [50.3, 61.8, 31, 1, 0],
  ];

  const RANGES = [
    [-17, 34.5, 20.6, 0.5, 122, 56], [-17, 34.5, 22, 0.42, 58, 24], [-17, 34.5, 20.4, 0.3, 16, 20], [-31.6, 44.2, 5.4, 0.34, -28, 100],
    [17.6, 27.6, 13, 0.2, 205, 30], [59, 17.4, 9.6, 0.3, 0, 180], [34.6, -15.6, 14.6, 0.34, 226, 44], [-39, -24, 8.4, 0.26, 205, 110],
    [81, 57, 7, 0.3, 0, 180],
  ];

  const SPOTS = [
    [-11.2, -43.3, 1.3, 0.36], [-11.2, -43.3, 6, 0.05], [-20.1, 9.6, 1.5, 0.2], [-20.1, 9.6, 6.4, 0.1], [-38, 8.1, 0.8, 0.18],
    [-38, 8.1, 4, 0.08], [-47.4, 23.7, 0.95, 0.62], [-47.4, 23.7, 2.6, 0.12], [46.8, 16.1, 0.8, 0.28], [46.8, 16.1, 2.6, 0.08],
    [51.6, -31.8, 1, 0.2], [51.6, -31.8, 3, 0.06], [59, -33.5, 1, 0.2], [59, -33.5, 3, 0.05], [-63.7, -24.6, 1.1, 0.2],
    [-63.7, -24.6, 4, 0.1], [-77.6, 8.4, 1, 0.22], [-77.6, 8.4, 4, 0.08], [-10.1, 73.4, 1.2, 0.14], [50.3, 61.8, 0.9, 0.16],
    [61.1, -8.9, 2.3, 0.14], [57.1, -19.9, 0.8, 0.2], [32.7, -0.4, 0.6, 0.32], [17.3, 2.8, 0.6, 0.26], [16, 16.3, 0.6, 0.26],
    [9.1, 14.5, 0.8, 0.2], [26.4, 17.2, 0.5, 0.2], [-13.1, 26.7, 1.6, 0.08], [-29.2, 23.3, 1.4, 0.08], [-20.6, 20.5, 0.6, 0.2],
    [-21, 25.8, 0.8, 0.08], [1.2, 33.9, 1.6, 0.1], [1.5, 30.7, 1.2, 0.1], [-4.6, -33, 1.7, 0.15], [15.6, -10.6, 1, 0.18],
    [19, -5.4, 1.3, 0.15], [23, -13.6, 1, 0.16], [26, -16.6, 1.1, 0.16], [49.6, 47.4, 0.7, 0.18], [47, 27.4, 0.6, 0.18],
    [11.8, 27.7, 0.4, 0.24], [-59, 7.5, 1.1, 0.09], [30.2, 13.4, 0.4, 0.16], [47.6, -1.9, 0.5, 0.14], [-43.4, 52.6, 0.7, 0.13],
    [-60, -13.4, 0.9, 0.16], [-46, -19.8, 0.7, 0.16], [-71, -20.4, 0.8, 0.18], [28, -23, 0.7, 0.16], [85, -17.6, 1.4, 0.18],
    [38, -31, 0.7, 0.13], [16, 21.9, 0.4, 0.16],
  ];

  const WISPS = [
    [-11.2, -43.3, 26, 0.11], [-11.2, -43.3, 54, 0.08], [-20.1, 9.6, 14.5, 0.17], [-20.1, 9.6, 27, 0.08], [-38, 8.1, 9, 0.12],
    [-38, 8.1, 14, 0.06], [-47.4, 23.7, 7, 0.14], [51.6, -31.8, 14, 0.11], [59, -33.5, 12, 0.08], [-63.7, -24.6, 14, 0.15],
    [-10.1, 73.4, 17, 0.14], [50.3, 61.8, 16, 0.14], [-77.6, 8.4, 15, 0.14], [61.1, -8.9, 9, 0.12], [57.1, -19.9, 9, 0.12],
    [1.2, 33.9, 7, 0.12], [16, 16.3, 5, 0.08], [46.5, 5.6, 6, 0.09], [46.8, 16.1, 8, 0.1], [-13.1, 26.7, 5, 0.08],
  ];

  const RAYS = [
    [-11.2, -43.3, -27, 3.4, 27, 0.6, 0.3, 0.75], [-11.2, -43.3, -27, 3.4, 25, 0.5, 0.24, -0.75], [-11.2, -43.3, 61, 3.4, 50, 0.8, 0.17, 0],
    [-11.2, -43.3, 70, 3, 40, 0.6, 0.14, 0.8], [-11.2, -43.3, 53, 3, 32, 0.55, 0.13, 0], [-11.2, -43.3, 87, 3, 46, 0.7, 0.14, 0],
    [-11.2, -43.3, 101, 3, 32, 0.6, 0.13, -0.6], [-11.2, -43.3, 19, 5, 78, 1.1, 0.08, 0], [-11.2, -43.3, 34, 3, 22, 0.5, 0.12, 0],
    [-11.2, -43.3, 6, 3, 20, 0.5, 0.12, 0], [-11.2, -43.3, 221, 3, 19, 0.6, 0.26, 0], [-11.2, -43.3, 199, 3, 16, 0.5, 0.18, 0],
    [-11.2, -43.3, 174, 3, 22, 0.6, 0.16, 0.5], [-11.2, -43.3, 148, 3, 24, 0.6, 0.14, 0], [-11.2, -43.3, 124, 3, 26, 0.6, 0.14, 0],
    [-11.2, -43.3, 247, 3, 14, 0.5, 0.13, 0], [-11.2, -43.3, 310, 3, 20, 0.5, 0.14, 0], [-11.2, -43.3, 281, 3, 13, 0.5, 0.11, 0],
    [16, 16.3, 11, 0.6, 19, 0.7, 0.12, 0],
    [46.8, 16.1, 301, 0.6, 8.5, 0.6, 0.22, 0], [46.8, 16.1, 154, 0.6, 8, 0.6, 0.22, 0], [46.8, 16.1, 18, 0.6, 6, 0.4, 0.14, 0],
    [46.8, 16.1, 84, 0.6, 13, 0.5, 0.12, 0], [46.8, 16.1, 108, 0.6, 11, 0.5, 0.12, 0],
  ];

  const glsl = (value) => value.toFixed(6);

  const SPHERE = `
    precision highp float;
    vec3 onSphere(vec2 p) {
      p /= max(length(p), 1.0);
      return vec3(p, sqrt(max(1.0 - dot(p, p), 0.0)));
    }
    vec3 eastAt(vec3 n) {
      return vec3(n.z, 0.0, -n.x) * inversesqrt(max(n.x * n.x + n.z * n.z, 0.0001));
    }
  `;

  const NOISE = `
    float hash(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.zyx + 31.32);
      return fract((p.x + p.y) * p.z);
    }
    vec4 noised(vec3 q) {
      vec3 i = floor(q);
      vec3 f = fract(q);
      vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
      float a = hash(i);
      float b = hash(i + vec3(1.0, 0.0, 0.0));
      float c = hash(i + vec3(0.0, 1.0, 0.0));
      float d = hash(i + vec3(1.0, 1.0, 0.0));
      float e = hash(i + vec3(0.0, 0.0, 1.0));
      float g = hash(i + vec3(1.0, 0.0, 1.0));
      float h = hash(i + vec3(0.0, 1.0, 1.0));
      float k = hash(i + vec3(1.0, 1.0, 1.0));
      float bx = b - a, cx = c - a, ex = e - a;
      float xy = a - b - c + d, yz = a - c - e + h, zx = a - b - e + g;
      float xyz = -a + b + c - d + e - g - h + k;
      return vec4(
        a + bx * u.x + cx * u.y + ex * u.z + xy * u.x * u.y + yz * u.y * u.z + zx * u.z * u.x + xyz * u.x * u.y * u.z,
        du * vec3(
          bx + xy * u.y + zx * u.z + xyz * u.y * u.z,
          cx + yz * u.z + xy * u.x + xyz * u.z * u.x,
          ex + zx * u.x + yz * u.y + xyz * u.x * u.y));
    }
  `;

  const ENCODE = `
    vec3 encodeRelief(vec2 slope, float horizon) {
      return clamp(vec3(slope / ${glsl(SLOPE_RANGE * 2)} + 0.5, (horizon - ${glsl(HORIZON_LOW)}) / ${glsl(HORIZON_HIGH - HORIZON_LOW)}), 0.0, 1.0);
    }
  `;

  const GROUND_VERTEX = `
    attribute vec2 corner;
    varying vec2 at;
    void main() {
      at = corner / ${glsl(MAP_FIT)};
      gl_Position = vec4(corner, 0.0, 1.0);
    }
  `;

  const GROUND_FRAGMENT = `
    ${SPHERE}${NOISE}${ENCODE}
    varying vec2 at;
    uniform sampler2D chart;
    const vec3 HUB = vec3(-0.1414, -0.6858, 0.7139);
    const mat3 TURN = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
    vec4 turned(vec3 q) {
      vec4 v = noised(q * TURN);
      return vec4(v.x, TURN * v.yzw);
    }
    float combed(vec3 n) {
      float along = dot(n, HUB);
      float far = acos(clamp(along, -1.0, 1.0));
      vec3 way = normalize(n - HUB * along + 0.0001);
      float strands = noised(way * 8.0 + far * 2.2).x * 0.5 + noised(way * 19.0 + far * 4.5).x * 0.35 + noised(way * 41.0 + far * 7.0).x * 0.25;
      float sector = 0.35 + 1.4 * noised(way * 2.6 + 21.0).x;
      return (strands - 0.55) * sector * smoothstep(0.06, 0.4, far) * exp(-far * 0.9);
    }
    void main() {
      vec3 n = onSphere(at);
      vec4 a = noised(n * 4.6 + 3.1);
      vec4 b = noised(n * 10.5 + a.yzw * 0.25 + 7.7);
      vec4 c = noised(n * 24.0 + b.yzw * 0.22 + 1.3);
      vec4 d = turned(n * 52.0 + c.yzw * 0.2 + 9.2);
      vec4 e = turned(n * 104.0 + d.yzw * 0.16 + 5.4);
      vec4 f = turned(n * 190.0 + e.yzw * 0.12 + 2.8);
      vec2 drift = b.yz * 0.01 + c.yz * 0.0075 + d.yz * 0.0016;
      vec2 place = (n.xy + drift) * ${glsl(MAP_FIT)};
      vec4 ink = texture2D(chart, vec2(place.x, -place.y) * 0.5 + 0.5);
      float speckle = (d.x - 0.5) * 0.5 + (e.x - 0.5) * 0.45 + (f.x - 0.5) * 0.3;
      float grit = (d.x - 0.5) * 0.3 + (e.x - 0.5) * 0.5 + (f.x - 0.5) * 0.5;
      float coast = 1.0 - abs(ink.r * 2.0 - 1.0);
      float shore = ink.r + ((c.x - 0.5) * 0.7 + speckle * 1.05) * (0.1 + 0.9 * coast);
      float blur = mix(0.2, 0.42, smoothstep(0.35, 0.7, b.x));
      float sea = smoothstep(0.5 - blur, 0.5 + blur, shore);
      float tone = ink.g / max(ink.r, 0.2);
      float water = tone + (a.x - 0.5) * 0.08 + (b.x - 0.5) * 0.09 + (c.x - 0.5) * 0.08 + grit * 0.1;
      float land = 0.665 + (ink.b - 0.5) * 0.42 + (a.x - 0.5) * 0.13 + (b.x - 0.5) * 0.15 + (c.x - 0.5) * 0.11 + grit * 0.13;
      land -= ink.r * 0.13;
      float albedo = mix(land, water, sea) + combed(n) * mix(0.36, 0.12, sea);
      vec3 rise = b.yzw * 0.045 + c.yzw * 0.06 + d.yzw * 0.07 + e.yzw * 0.05 + f.yzw * 0.03;
      rise *= mix(1.0, 0.13, sea);
      float fold = c.x + d.x * 0.35 - 0.67;
      rise += (c.yzw + d.yzw * 0.7) * sea * 0.05 * exp(-fold * fold * 500.0) * sign(fold);
      float horizon = ((a.x - 0.5) * 0.14 + (b.x - 0.5) * 0.19 + (c.x - 0.5) * 0.15 + (d.x - 0.5) * 0.09) * mix(1.0, 0.12, sea);
      vec3 east = eastAt(n);
      vec2 slope = vec2(dot(rise, east), dot(rise, cross(n, east)));
      gl_FragColor = vec4(encodeRelief(slope, horizon), albedo);
    }
  `;

  const CRATER_VERTEX = `
    precision highp float;
    attribute vec2 corner;
    attribute vec4 place;
    attribute vec4 shape;
    attribute vec4 trait;
    varying vec2 at;
    varying vec4 vPlace;
    varying vec4 vShape;
    varying vec4 vTrait;
    void main() {
      at = place.xy + corner * 2.0 * sin(min(place.w * ${glsl(CRATER_REACH)}, 3.0) * 0.5);
      vPlace = place;
      vShape = shape;
      vTrait = trait;
      gl_Position = vec4(at * ${glsl(MAP_FIT)}, 0.0, 1.0);
    }
  `;

  const CRATER_FRAGMENT = `
    ${SPHERE}${NOISE}${ENCODE}
    varying vec2 at;
    varying vec4 vPlace;
    varying vec4 vShape;
    varying vec4 vTrait;
    vec2 onGround(vec3 v, vec3 n) {
      vec3 east = eastAt(n);
      return vec2(dot(v, east), dot(v, cross(n, east)));
    }
    vec4 crater(vec3 n, vec3 away, float d, float size) {
      vec4 rough = noised(n * (2.4 / size) + vTrait.w);
      vec4 fine = noised(n * (6.5 / size) + vTrait.w * 1.7);
      d += (rough.x - 0.5) * 0.26 * d + (fine.x - 0.5) * 0.08;
      float depth = vShape.x, basin = vShape.y, soft = vShape.z;
      float crest = smoothstep(1.0 - soft, 1.0 + soft, d);
      float wall = smoothstep(basin - 0.16, basin + 0.2, d) * (1.0 - crest);
      float flank = crest * exp(-3.4 * max(d - 1.0, 0.0));
      float peak = vShape.w * depth * 26.0 * d * exp(-d * d * 70.0);
      float bowl = 0.4 * d * (1.0 - wall) * (1.0 - crest);
      float slope = depth * (1.3 / (1.02 - basin) * (wall - 0.42 * flank) + bowl) - peak;
      float rim = (d - 1.0) * 6.0;
      float horizon = depth * (1.0 - smoothstep(basin - 0.05, 0.98, d)) - 0.03 * exp(-rim * rim);
      vec2 tilt = onGround(away * slope + fine.yzw * mix(0.015, 0.08, wall + flank), n);
      return vec4(encodeRelief(tilt, horizon), 1.0 - smoothstep(1.0, ${glsl(CRATER_REACH)}, d));
    }
    vec4 range(vec3 n, vec3 away, float d, float size) {
      vec4 wide = noised(n * 9.0 + vTrait.w);
      vec4 rough = noised(n * 27.0 + wide.yzw * 0.3 + vTrait.w);
      vec4 fine = noised(n * 64.0 + rough.yzw * 0.25 + vTrait.w * 1.7);
      vec4 grit = noised(n * 140.0 + vTrait.w);
      float offset = (d - 1.0) * size / 0.0174533 + (wide.x - 0.5) * 3.2;
      float band = smoothstep(-1.5, 0.1, offset) * exp(-max(offset, 0.0) * 0.42);
      float height = rough.x * 0.6 + fine.x * 0.4;
      float mass = smoothstep(0.38, 0.6, height + band * 0.12) * band;
      vec3 heart = vPlace.xyz;
      vec2 bearing = onGround(n - heart * dot(n, heart), heart);
      float facing = dot(bearing / max(length(bearing), 0.00001), vec2(sin(vTrait.y), cos(vTrait.y)));
      mass *= smoothstep(vTrait.z - 0.08, vTrait.z + 0.12, facing);
      vec3 rise = (rough.yzw * 0.45 + fine.yzw * 0.5 + grit.yzw * 0.24) * vShape.x + away * 0.12 * exp(-offset * offset * 0.8);
      return vec4(encodeRelief(onGround(rise, n), 0.05 - height * 0.2), mass * 0.92);
    }
    void main() {
      vec3 n = onSphere(at);
      vec3 heart = vPlace.xyz;
      float size = vPlace.w;
      float d = 2.0 * asin(min(length(n - heart) * 0.5, 1.0)) / size;
      vec3 away = n * dot(n, heart) - heart;
      away /= max(length(away), 0.00001);
      gl_FragColor = vTrait.x < 0.5 ? crater(n, away, d, size) : range(n, away, d, size);
    }
  `;

  const MARK_VERTEX = `
    precision highp float;
    attribute vec3 spot;
    attribute vec4 course;
    attribute float style;
    varying vec4 vCourse;
    varying vec4 vSpot;
    void main() {
      vSpot = vec4(spot, style);
      vCourse = course;
      gl_Position = vec4(spot.xy * ${glsl(MAP_FIT)}, 0.0, 1.0);
    }
  `;

  const MARK_FRAGMENT = `
    ${SPHERE}${NOISE}
    varying vec4 vCourse;
    varying vec4 vSpot;
    float glowSpot(vec2 p, float seed) {
      float d = length(p) * (0.8 + 0.5 * noised(vec3(normalize(p + 0.0001) * 2.6, seed)).x);
      float body = max(1.0 - d, 0.0);
      return body * body * (3.0 - 2.0 * body);
    }
    float wisps(vec2 p, float seed, float broad) {
      float d = length(p);
      vec2 bend = noised(vec3(p * 3.4, seed + 3.0)).yz * mix(0.24, 0.1, broad) + noised(vec3(p * 8.0, seed + 6.0)).yz * mix(0.12, 0.02, broad);
      vec2 way = normalize(p + 0.0001 + bend * d);
      float reach = mix(0.6, 0.32, broad) + mix(0.42, 0.95, broad) * pow(noised(vec3(way * 2.6, seed)).x, 1.4);
      float strand = noised(vec3(way * mix(7.0, 4.0, broad), seed + 5.0 + d * 2.6)).x * 0.55 + noised(vec3(way * mix(17.0, 11.0, broad), seed + 11.0 + d * 5.0)).x * 0.45;
      float body = 1.0 - smoothstep(0.06, 1.0, d / reach);
      return body * mix(1.0, smoothstep(0.03, 0.14, d), broad) * mix(0.66, 0.35, broad) * (1.0 + mix(0.8 * smoothstep(0.1, 0.45, d), 2.6, broad) * smoothstep(0.4, 0.8, strand));
    }
    float streak(vec2 p) {
      float body = 1.0 - p.y * p.y;
      return body * body * smoothstep(0.0, 0.34, p.x) * pow(max(1.0 - p.x, 0.0), 0.8) * 1.25;
    }
    void main() {
      vec3 n = onSphere(vSpot.xy);
      float cloud = noised(n * 30.0 + vCourse.w).x * 0.55 + noised(n * 84.0 + vCourse.w).x * 0.55;
      float light = vSpot.w < 0.5 ? glowSpot(vCourse.xy, vCourse.w) * (0.7 + 0.5 * cloud)
        : vSpot.w < 1.5 ? wisps(vCourse.xy, vCourse.w, 0.0) * (0.55 + 0.75 * cloud)
        : vSpot.w < 2.5 ? wisps(vCourse.xy, vCourse.w, 1.0) * smoothstep(0.1, 0.9, cloud) * 1.6
        : streak(vCourse.xy) * smoothstep(0.28, 0.8, cloud);
      gl_FragColor = vec4(vSpot.z < 0.0 ? 0.0 : vCourse.z * light);
    }
  `;

  const MOON_VERTEX = `
    precision highp float;
    attribute vec2 corner;
    uniform vec4 frame;
    uniform vec2 screen;
    varying vec2 at;
    void main() {
      vec2 offset = corner * frame.w;
      at = offset / frame.z;
      gl_Position = vec4((frame.xy + offset) / screen * 2.0 - 1.0, 0.0, 1.0);
    }
  `;

  const MOON_FRAGMENT = `
    ${SPHERE}
    varying vec2 at;
    uniform sampler2D map;
    uniform vec4 frame;
    uniform vec3 light;
    uniform vec2 axis;
    uniform vec4 rows[3];
    uniform vec3 night;
    uniform vec3 sea;
    uniform vec3 land;
    uniform vec3 aura;
    uniform vec4 mood;
    uniform vec4 law;
    uniform float dark;
    float grain(vec2 p) {
      return 52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)));
    }
    float row(vec2 p, vec4 r) {
      vec2 rise = vec2(p.y - r.x, p.y + r.x);
      vec2 depth = ${glsl(HALO_CORE)} + rise * rise;
      float from = r.y - p.x, to = r.z - p.x;
      vec2 span = to * inversesqrt(depth + to * to) - from * inversesqrt(depth + from * from);
      return r.w * dot(span, 1.0 / depth);
    }
    float glowNear(vec2 q, float r) {
      float horn = length(vec2(q.x, abs(q.y) - 1.0));
      float beyond = max(r - 1.0, 0.0);
      float outer = q.x > 0.0 ? beyond : mix(horn, beyond, law.w);
      float inner = min(max(law.y * sqrt(max(1.0 - q.y * q.y, 0.0)) - q.x, 0.0), horn);
      float gap = mix(inner, outer, smoothstep(0.88, 1.0, r));
      float lean = q.x / max(r, 0.001);
      float width = (1.0 - law.y) * sqrt(lean * lean + 0.1);
      float side = mix(0.5 + 0.5 * lean / sqrt(lean * lean + 0.18), 1.0, law.w);
      return side * (1.0 - exp(-width * 12.0)) * (0.6 * exp(-gap * 10.0) + 0.4 * exp(-gap * 3.6));
    }
    vec4 surface(vec2 p, vec4 ground) {
      vec3 n = onSphere(p);
      vec3 east = eastAt(n);
      vec2 slope = (ground.rg - 0.5) * ${glsl(SLOPE_RANGE * 2)} * law.z;
      vec3 climb = slope.x * east + slope.y * cross(n, east);
      vec3 m = n - climb;
      m = normalize(vec3(m.xy, max(m.z, 0.06)));
      float height = dot(n, light);
      float horizon = (ground.b * ${glsl(HORIZON_HIGH - HORIZON_LOW)} + ${glsl(HORIZON_LOW)}) * law.z * smoothstep(-0.1, 0.4, n.z);
      horizon += max(horizon, 0.0) * clamp(2.5 * dot(climb, light) / max(horizon, 0.02), -0.6, 1.2);
      float soft = 0.022 + 0.2 * abs(horizon);
      float open = smoothstep(horizon - soft, horizon + soft, height);
      float sun = max(dot(m, light), 0.0) * mix(1.0, open, min((1.0 + law.y) * 2.0, 1.0));
      float lit = 1.4 - 1.4 * exp(-1.25 * pow(mix(sun, 2.0 * sun / (sun + m.z), law.x) * mood.w, 0.8));
      float albedo = ground.a;
      float tone = albedo * 1.5 - 0.155;
      vec3 skin = mix(sea, land, smoothstep(0.34, 0.74, albedo)) * (tone - max(tone - 0.84, 0.0) * 0.55);
      vec3 day = skin * lit * (0.84 + 0.16 * smoothstep(0.0, 0.6, n.z));
      vec3 dusk = night * dark + vec3(0.1, 0.13, 0.15) * (albedo * 1.3 - 0.22) * mood.z * (0.6 + 0.4 * n.z);
      float shade = 1.0 - min(lit, 1.0) * 0.92;
      return vec4(dusk * shade + day * (1.0 - night * 0.5), shade);
    }
    void main() {
      float r = length(at);
      vec2 p = at / max(r, 1.0);
      vec4 ground = texture2D(map, p * ${glsl(MAP_FIT * 0.5)} + 0.5, -0.3);
      if (r >= ${glsl(HALO_REACH)}) {
        gl_FragColor = vec4(0.0);
        return;
      }
      vec2 q = vec2(dot(at, axis), axis.x * at.y - axis.y * at.x);
      float fall = clamp((${glsl(HALO_REACH)} - r) / ${glsl(HALO_REACH - 1)}, 0.0, 1.0);
      fall *= fall * (3.0 - 2.0 * fall);
      float cover = clamp((1.0 - r) * frame.z + 0.5, 0.0, 1.0);
      vec4 face = vec4(0.0, 0.0, 0.0, 1.0);
      if (cover > 0.0) face = surface(p, ground);
      float wide = row(q, rows[0]) + row(q, rows[1]) + row(q, rows[2]);
      float front = mix(mix(0.22, mix(0.55, 0.96, law.w), face.a), 1.0, smoothstep(0.94, 1.02, r));
      vec3 glow = (aura * wide * 0.5 + land * glowNear(q, r) * 0.17) * front * mood.y * fall;
      float veil = max(glow.r, max(glow.g, glow.b));
      float alpha = cover * (1.0 - face.a * (1.0 - dark)) * (1.0 - veil) + veil;
      vec3 paint = face.rgb * cover * (1.0 - veil) + glow;
      vec3 speck = (fract(grain(gl_FragCoord.xy) + vec3(0.0, 0.37, 0.71)) - 0.5) / 255.0;
      gl_FragColor = vec4(paint * mood.x + speck * min(alpha * 255.0, 1.0), alpha * mood.x);
    }
  `;

  const toPoint = (lon, lat) => {
    const flat = Math.cos(lat * DEGREE);
    return [flat * Math.sin(lon * DEGREE), Math.sin(lat * DEGREE), flat * Math.cos(lon * DEGREE)];
  };

  const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

  function createRandom(seed) {
    let state = seed;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function outlineOf(points) {
    const outline = [];
    for (let i = 0; i < points.length; i += 2) outline.push(toPoint(points[i], points[i + 1]));
    return outline;
  }

  function capOutline(lon, lat, radius) {
    const outline = [];
    for (let i = 0; i < 14; i += 1) outline.push(travel(toPoint(lon, lat), (i / 14) * TAU, radius * DEGREE));
    return outline;
  }

  function compassAt(point) {
    const flat = Math.max(Math.hypot(point[0], point[2]), 0.0001);
    const east = [point[2] / flat, 0, -point[0] / flat];
    const north = [
      point[1] * east[2] - point[2] * east[1],
      point[2] * east[0] - point[0] * east[2],
      point[0] * east[1] - point[1] * east[0],
    ];
    return { east, north };
  }

  function travel(point, azimuth, distance) {
    const { east, north } = compassAt(point);
    const s = Math.sin(distance), c = Math.cos(distance), e = Math.sin(azimuth), n = Math.cos(azimuth);
    return point.map((value, i) => value * c + (east[i] * e + north[i] * n) * s);
  }

  function isInside(outline, x, y) {
    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
      const a = outline[i], b = outline[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }

  function boundsOf(outline) {
    const xs = outline.map((point) => point[0]), ys = outline.map((point) => point[1]);
    return { outline, left: Math.min(...xs), right: Math.max(...xs), low: Math.min(...ys), high: Math.max(...ys) };
  }

  function createSeaTest() {
    const boxes = SEAS.map(([, points]) => boundsOf(outlineOf(points)));
    return (x, y) => boxes.some((box) =>
      x > box.left && x < box.right && y > box.low && y < box.high && isInside(box.outline, x, y));
  }

  function stain(pen, outline, color, blur) {
    const half = CHART_SIZE / 2, away = CHART_SIZE * 3;
    pen.shadowColor = color;
    pen.shadowBlur = blur;
    pen.shadowOffsetX = away;
    pen.beginPath();
    outline.forEach((point) => pen.lineTo(half + point[0] * half * MAP_FIT - away, half - point[1] * half * MAP_FIT));
    pen.closePath();
    pen.fill();
  }

  const channel = (value) => Math.round(value * 255);

  function paintChart() {
    const canvas = document.createElement('canvas');
    canvas.width = CHART_SIZE;
    canvas.height = CHART_SIZE;
    const pen = canvas.getContext('2d');
    pen.fillStyle = 'rgb(0, 0, 128)';
    pen.fillRect(0, 0, CHART_SIZE, CHART_SIZE);
    TINTS.forEach(([lon, lat, radius, level]) =>
      stain(pen, capOutline(lon, lat, radius), `rgba(0, 0, ${channel(level)}, 0.85)`, radius * 3));
    SEAS.forEach(([tone, points]) => stain(pen, outlineOf(points), `rgb(255, ${channel(tone)}, 128)`, 11));
    LAKES.forEach(([lon, lat, radius, tone]) =>
      stain(pen, capOutline(lon, lat, radius), `rgb(255, ${channel(tone)}, 128)`, 5));
    pen.globalCompositeOperation = 'multiply';
    SHADES.forEach(([lon, lat, radius, level]) =>
      stain(pen, capOutline(lon, lat, radius), `rgb(255, ${channel(level)}, 255)`, radius * 4));
    return canvas;
  }

  const depthOf = (km) => (km < 15 ? 0.4 : (2.088 * Math.pow(km, 0.301)) / km);

  const floorOf = (km) => Math.min(0.1 + Math.max(km - 12, 0) * 0.0078, 0.66);

  function describeCrater(lon, lat, km, fresh, peak, seed) {
    const point = toPoint(lon, lat);
    return {
      km, fresh, point, radius: km / 2 / MOON_KM,
      shape: [depthOf(km) * (0.4 + 0.75 * fresh), floorOf(km), 0.24 - 0.17 * fresh, peak],
      trait: [0, 0, 0, seed],
    };
  }

  function describeRange([lon, lat, radius, depth, azimuth, spread], seed) {
    return {
      km: radius * 60, fresh: 0, point: toPoint(lon, lat), radius: radius * DEGREE,
      shape: [depth, 0.955, 0.018, 0],
      trait: [1, azimuth * DEGREE, Math.cos(spread * DEGREE), seed],
    };
  }

  function scatterCraters(random) {
    const isSea = createSeaTest();
    const craters = [];
    const small = 14, large = 130, slope = 1.62;
    const ratio = 1 - Math.pow(small / large, slope);
    while (craters.length < 3500) {
      const z = random(), turn = random() * TAU, flat = Math.sqrt(1 - z * z);
      const x = flat * Math.cos(turn), y = flat * Math.sin(turn);
      const km = small * Math.pow(1 - random() * ratio, -1 / slope);
      const luck = random(), age = random(), seed = random() * 50;
      if (isSea(x, y) && luck > (km < 22 ? 0.07 : 0.02)) continue;
      const crater = describeCrater(0, 0, km, (age * age * 0.9 + 0.08) * Math.min(0.3 + km / 45, 1), 0, seed);
      crater.point = [x, y, z];
      craters.push(crater);
    }
    return craters;
  }

  function gatherCraters(random) {
    const scattered = scatterCraters(random);
    const named = CRATERS.map(([lon, lat, km, fresh, peak]) => describeCrater(lon, lat, km, fresh, peak, random() * 50));
    const all = scattered.concat(named).sort((a, b) => b.km - a.km);
    const ranges = RANGES.map((range) => describeRange(range, random() * 50));
    const young = (crater) => crater.fresh > 0.72 && crater.km > 24;
    return ranges.concat(all.filter((crater) => !young(crater)), all.filter(young));
  }

  const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

  function quadIndices(count) {
    const indices = new Uint16Array(count * 6);
    for (let i = 0; i < count; i += 1) indices.set([0, 1, 2, 0, 2, 3].map((k) => i * 4 + k), i * 6);
    return indices;
  }

  function craterMesh(craters) {
    const vertices = new Float32Array(craters.length * 4 * 14);
    let cursor = 0;
    craters.forEach((crater) => CORNERS.forEach((corner) => {
      vertices.set([...corner, ...crater.point, crater.radius, ...crater.shape, ...crater.trait], cursor);
      cursor += 14;
    }));
    return { vertices, indices: quadIndices(craters.length), layout: [['corner', 2], ['place', 4], ['shape', 4], ['trait', 4]] };
  }

  const MARK_LAYOUT = [['spot', 3], ['course', 4], ['style', 1]];

  function pushPatch(mesh, style, { point, radius, strength, seed }) {
    const { east, north } = compassAt(point);
    const reach = 2 * Math.sin(Math.min(radius, 1.4) / 2);
    const first = mesh.vertices.length / 8;
    CORNERS.forEach(([u, v]) => {
      const lifted = point.map((value, i) => value + (east[i] * u + north[i] * v) * reach);
      mesh.vertices.push(...lifted, u, v, strength, seed, style);
    });
    mesh.indices.push(...[0, 1, 2, 0, 2, 3].map((k) => first + k));
  }

  function pushRay(mesh, { point, azimuth, start, length, width, strength, side, seed }) {
    const steps = 14;
    const origin = travel(point, azimuth + Math.PI / 2, side);
    const first = mesh.vertices.length / 8;
    for (let i = 0; i <= steps; i += 1) {
      const along = i / steps, distance = start + length * along;
      const spread = width * (0.6 + 0.7 * along);
      [-1, 1].forEach((across) => {
        const turn = azimuth + Math.atan2(across * spread, Math.sin(distance));
        mesh.vertices.push(...travel(origin, turn, distance), along, across, strength, seed, 3);
      });
      if (i < steps) mesh.indices.push(...[0, 1, 2, 2, 1, 3].map((k) => first + i * 2 + k));
    }
  }

  const asPatch = (random) => ([lon, lat, radius, strength]) => (
    { point: toPoint(lon, lat), radius: radius * DEGREE, strength, seed: random() * 50 });

  const asRay = (random) => ([lon, lat, azimuth, start, length, width, strength, side]) => ({
    point: toPoint(lon, lat), azimuth: azimuth * DEGREE, start: start * DEGREE, length: length * DEGREE,
    width: width * DEGREE, strength, side: side * DEGREE, seed: random() * 50,
  });

  function gatherSparks(random, craters) {
    const isBright = (crater) => crater.fresh > 0.4 && crater.km < 24 && crater.trait[0] === 0;
    return craters.filter(isBright).map((crater) => ({
      point: crater.point, radius: crater.radius * (1 + random() * 1.6),
      strength: 0.05 + 0.24 * Math.pow(random(), 2.4), seed: random() * 50,
    }));
  }

  function markMesh(random, craters) {
    const mesh = { vertices: [], indices: [] };
    SPOTS.map(asPatch(random)).forEach((spot) => pushPatch(mesh, 0, { ...spot, radius: spot.radius * 1.5 }));
    gatherSparks(random, craters).forEach((spark) => pushPatch(mesh, 0, spark));
    WISPS.map(asPatch(random)).forEach((wisp) => pushPatch(mesh, wisp.radius > 0.3 ? 2 : 1, wisp));
    RAYS.map(asRay(random)).forEach((ray) => pushRay(mesh, ray));
    return { vertices: new Float32Array(mesh.vertices), indices: new Uint16Array(mesh.indices), layout: MARK_LAYOUT };
  }

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  function startProgram(gl, vertexSource, fragmentSource, first) {
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, first);
    gl.linkProgram(program);
    return { program, vertex, fragment };
  }

  function startPrograms(gl) {
    return {
      moon: startProgram(gl, MOON_VERTEX, MOON_FRAGMENT, 'corner'),
      ground: startProgram(gl, GROUND_VERTEX, GROUND_FRAGMENT, 'corner'),
      crater: startProgram(gl, CRATER_VERTEX, CRATER_FRAGMENT, 'corner'),
      mark: startProgram(gl, MARK_VERTEX, MARK_FRAGMENT, 'spot'),
    };
  }

  function finishProgram(gl, { program, vertex, fragment }) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('moon: ' + gl.getShaderInfoLog(vertex) + gl.getShaderInfoLog(fragment) + gl.getProgramInfoLog(program));
    }
    [vertex, fragment].forEach((shader) => {
      gl.detachShader(program, shader);
      gl.deleteShader(shader);
    });
    return program;
  }

  function findArrayTools(gl) {
    const instancing = gl.getExtension('ANGLE_instanced_arrays');
    const groups = gl.getExtension('OES_vertex_array_object');
    const count = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
    const readDivisor = (slot) => (instancing ? gl.getVertexAttrib(slot, instancing.VERTEX_ATTRIB_ARRAY_DIVISOR_ANGLE) : 0);
    const setDivisor = (slot, value) => { if (instancing) instancing.vertexAttribDivisorANGLE(slot, value); };
    const readGroup = () => (groups ? gl.getParameter(groups.VERTEX_ARRAY_BINDING_OES) : null);
    const bindGroup = (group) => { if (groups) groups.bindVertexArrayOES(group); };
    const disableFrom = (first) => { for (let slot = first; slot < count; slot += 1) gl.disableVertexAttribArray(slot); };
    return { count, readDivisor, setDivisor, readGroup, bindGroup, disableFrom };
  }

  function bindLayout(gl, tools, program, layout) {
    const stride = layout.reduce((sum, [, size]) => sum + size, 0) * 4;
    tools.disableFrom(0);
    let offset = 0;
    layout.forEach(([name, size]) => {
      const slot = gl.getAttribLocation(program, name);
      if (slot >= 0) {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot, size, gl.FLOAT, false, stride, offset);
        tools.setDivisor(slot, 0);
      }
      offset += size * 4;
    });
  }

  function drawMesh(gl, tools, started, mesh) {
    const program = finishProgram(gl, started);
    const vertices = gl.createBuffer(), indices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.useProgram(program);
    bindLayout(gl, tools, program, mesh.layout);
    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
    gl.deleteBuffer(vertices);
    gl.deleteBuffer(indices);
    gl.deleteProgram(program);
  }

  const SWITCHES = ['BLEND', 'CULL_FACE', 'DEPTH_TEST', 'SCISSOR_TEST', 'STENCIL_TEST', 'SAMPLE_COVERAGE', 'SAMPLE_ALPHA_TO_COVERAGE'];
  const UNPACKS = ['UNPACK_FLIP_Y_WEBGL', 'UNPACK_PREMULTIPLY_ALPHA_WEBGL', 'UNPACK_ALIGNMENT', 'UNPACK_COLORSPACE_CONVERSION_WEBGL'];

  function rememberAttribute(gl, tools, slot) {
    const read = (name) => gl.getVertexAttrib(slot, gl['VERTEX_ATTRIB_ARRAY_' + name]);
    const on = read('ENABLED'), buffer = read('BUFFER_BINDING'), divisor = tools.readDivisor(slot);
    const pointer = [read('SIZE'), read('TYPE'), read('NORMALIZED'), read('STRIDE'), gl.getVertexAttribOffset(slot, gl.VERTEX_ATTRIB_ARRAY_POINTER)];
    return () => {
      if (buffer) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.vertexAttribPointer(slot, ...pointer);
      }
      tools.setDivisor(slot, divisor);
      if (on) gl.enableVertexAttribArray(slot);
      else gl.disableVertexAttribArray(slot);
    };
  }

  function rememberState(gl, tools) {
    const read = (name) => gl.getParameter(gl[name]);
    const group = tools.readGroup();
    tools.bindGroup(null);
    const attributes = Array.from({ length: tools.count }, (_, slot) => rememberAttribute(gl, tools, slot));
    const unit = read('ACTIVE_TEXTURE');
    gl.activeTexture(gl.TEXTURE0);
    const switches = SWITCHES.map((name) => [name, gl.isEnabled(gl[name])]);
    const unpacks = UNPACKS.map((name) => [name, read(name)]);
    const kept = {
      frame: read('FRAMEBUFFER_BINDING'), viewport: read('VIEWPORT'), program: read('CURRENT_PROGRAM'), texture: read('TEXTURE_BINDING_2D'),
      vertices: read('ARRAY_BUFFER_BINDING'), indices: read('ELEMENT_ARRAY_BUFFER_BINDING'), mask: read('COLOR_WRITEMASK'),
      equations: [read('BLEND_EQUATION_RGB'), read('BLEND_EQUATION_ALPHA')],
      factors: [read('BLEND_SRC_RGB'), read('BLEND_DST_RGB'), read('BLEND_SRC_ALPHA'), read('BLEND_DST_ALPHA')],
    };
    return () => {
      attributes.forEach((restoreAttribute) => restoreAttribute());
      switches.forEach(([name, on]) => (on ? gl.enable(gl[name]) : gl.disable(gl[name])));
      unpacks.forEach(([name, value]) => gl.pixelStorei(gl[name], value));
      gl.bindFramebuffer(gl.FRAMEBUFFER, kept.frame);
      gl.viewport(...kept.viewport);
      gl.useProgram(kept.program);
      gl.bindTexture(gl.TEXTURE_2D, kept.texture);
      gl.activeTexture(unit);
      gl.bindBuffer(gl.ARRAY_BUFFER, kept.vertices);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kept.indices);
      gl.colorMask(...kept.mask);
      gl.blendEquationSeparate(...kept.equations);
      gl.blendFuncSeparate(...kept.factors);
      tools.bindGroup(group);
    };
  }

  function createTexture(gl, size, pixels, shrink) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, shrink);
    if (pixels) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return texture;
  }

  function prepareBake(gl) {
    SWITCHES.forEach((name) => gl.disable(gl[name]));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.blendEquation(gl.FUNC_ADD);
    gl.colorMask(true, true, true, true);
  }

  function bakeGround(gl, tools, program, picture) {
    const chart = createTexture(gl, CHART_SIZE, picture, gl.LINEAR);
    const mesh = { vertices: new Float32Array(CORNERS.flat()), indices: quadIndices(1), layout: [['corner', 2]] };
    drawMesh(gl, tools, program, mesh);
    gl.deleteTexture(chart);
  }

  function bakeCraters(gl, tools, program, mesh) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(true, true, true, false);
    drawMesh(gl, tools, program, mesh);
  }

  function bakeLight(gl, tools, program, mesh) {
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.colorMask(false, false, false, true);
    drawMesh(gl, tools, program, mesh);
  }

  function planMap() {
    const random = createRandom(1313);
    const craters = gatherCraters(random);
    return { picture: paintChart(), craters: craterMesh(craters), marks: markMesh(random, craters) };
  }

  function bakeMap(gl, tools, programs, plan) {
    const map = createTexture(gl, MAP_SIZE, null, gl.LINEAR_MIPMAP_LINEAR);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
    gl.viewport(0, 0, MAP_SIZE, MAP_SIZE);
    bakeGround(gl, tools, programs.ground, plan.picture);
    bakeCraters(gl, tools, programs.crater, plan.craters);
    bakeLight(gl, tools, programs.mark, plan.marks);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.deleteFramebuffer(frame);
    return map;
  }

  function createQuad(gl) {
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return quad;
  }

  const SILVER = { land: [0.97, 1, 1.03], sea: [0.88, 0.99, 1.1], aura: [0.46, 0.64, 0.75] };
  const IVORY = { land: [1.045, 1, 0.905], sea: [0.94, 0.98, 0.985], aura: [0.56, 0.68, 0.7] };
  const HALO_ROWS = [1 / 6, 1 / 2, 5 / 6];

  function haloRows(edge) {
    const lit = Math.max((1 - edge) / 2, 0.0005);
    const weight = (Math.sqrt(HALO_CORE) / TAU / 3) * Math.pow(lit, -0.5);
    return new Float32Array(HALO_ROWS.flatMap((y) => {
      const half = Math.sqrt(1 - y * y);
      return [y, half * edge, half, weight];
    }));
  }

  function lunarLaw(edge) {
    const angle = 180 - Math.acos(edge) / DEGREE;
    return angle > 80 ? 0.25 : Math.max(1 - 0.019 * angle + 0.000242 * angle * angle - 0.00000146 * angle * angle * angle, 0.25);
  }

  function darknessOf(night) {
    const sky = night[0] * 0.21 + night[1] * 0.72 + night[2] * 0.07;
    const dark = Math.min(Math.max((0.36 - sky) / 0.12, 0), 1);
    return dark * dark * (3 - 2 * dark);
  }

  const reliefFor = (edge) => 0.45 + 0.55 * Math.min((1 - edge) / 0.6, 1);

  function describeLight(p) {
    const turn = p.phase * TAU, edge = Math.cos(turn), side = Math.sin(turn);
    const lean = side < 0 ? p.tilt + Math.PI : p.tilt;
    const axis = [Math.cos(lean), -Math.sin(lean)];
    const reach = Math.abs(side);
    return { edge, axis, light: [axis[0] * reach, axis[1] * reach, -edge], rows: haloRows(edge), law: lunarLaw(edge) };
  }

  const UNIFORMS = ['frame', 'screen', 'light', 'axis', 'rows', 'night', 'sea', 'land', 'aura', 'mood', 'law', 'dark', 'map'];

  const idle = { draw: () => {}, dispose: () => {} };

  function create(gl) {
    if (gl.isContextLost()) return idle;
    const programs = startPrograms(gl);
    const plan = planMap();
    const tools = findArrayTools(gl);
    const restore = rememberState(gl, tools);
    prepareBake(gl);
    const map = bakeMap(gl, tools, programs, plan);
    const quad = createQuad(gl);
    const program = finishProgram(gl, programs.moon);
    const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));
    restore();

    function prepareState(p) {
      gl.viewport(0, 0, p.width, p.height);
      SWITCHES.forEach((name) => gl.disable(gl[name]));
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.colorMask(true, true, true, true);
      tools.bindGroup(null);
      tools.disableFrom(1);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tools.setDivisor(0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.useProgram(program);
    }

    function draw(p) {
      if (p.alpha <= 0 || p.radius <= 0) return;
      const sky = describeLight(p);
      const half = p.halo > 0 ? p.radius * HALO_REACH : p.radius + 2;
      const dark = darknessOf(p.night);
      const earth = Math.pow((1 + sky.edge) / 2, 1.5) * dark;
      const exposure = 1 + 0.9 * Math.pow((1 + sky.edge) / 2, 4);
      prepareState(p);
      gl.uniform1i(at.map, 0);
      gl.uniform4f(at.frame, p.cx, p.height - p.cy, p.radius, half);
      gl.uniform2f(at.screen, p.width, p.height);
      gl.uniform3fv(at.light, sky.light);
      gl.uniform2fv(at.axis, sky.axis);
      gl.uniform4fv(at.rows, sky.rows);
      gl.uniform3fv(at.night, p.night);
      gl.uniform3fv(at.sea, mix(SILVER.sea, IVORY.sea, p.warmth));
      gl.uniform3fv(at.land, mix(SILVER.land, IVORY.land, p.warmth));
      gl.uniform3fv(at.aura, mix(SILVER.aura, IVORY.aura, p.warmth));
      gl.uniform4f(at.mood, p.alpha, p.halo, earth, exposure);
      gl.uniform1f(at.dark, dark);
      gl.uniform4f(at.law, sky.law, sky.edge, reliefFor(sky.edge), Math.pow(Math.max(-sky.edge, 0), 0.6));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function dispose() {
      if (gl.getParameter(gl.CURRENT_PROGRAM) === program) gl.useProgram(null);
      gl.deleteTexture(map);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    }

    return { draw, dispose };
  }

  Mazal.moon = { create };
})();
