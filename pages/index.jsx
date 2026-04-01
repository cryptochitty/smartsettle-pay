// Root page — redirects to /minipay
// If you want to keep the main SmartSettle landing at /, remove this redirect

export default function Home() {
  return null;
}

export async function getServerSideProps() {
  return {
    redirect: { destination: "/minipay", permanent: false },
  };
}
