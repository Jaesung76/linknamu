import { MongoClient } from "mongodb";

// 개발 모드의 핫 리로드 때마다 새 연결이 생기지 않도록 전역에 보관합니다.
const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

// 연결은 실제로 DB가 필요할 때 처음 만듭니다.
// (모듈을 불러오는 시점에 검사하면, 환경변수가 없는 빌드 단계에서 실패합니다.)
function getClient(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI 환경변수가 설정되지 않았습니다. .env.local 또는 Vercel 환경변수를 확인하세요.");
    }
    globalForMongo._mongoClientPromise = new MongoClient(uri).connect().catch((error) => {
      // 연결에 실패하면 다음 요청에서 다시 시도할 수 있도록 비웁니다.
      globalForMongo._mongoClientPromise = undefined;
      throw error;
    });
  }
  return globalForMongo._mongoClientPromise;
}

/** 링크별 클릭 수 문서: { _id: 링크 id, count: 숫자 } */
type ClickDoc = { _id: string; count: number };

export async function getClicksCollection() {
  const client = await getClient();
  // DB 이름은 URI 경로(/linknamu)에서 가져옵니다.
  return client.db().collection<ClickDoc>("clicks");
}
