
export default function pullInfo() {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo;
}