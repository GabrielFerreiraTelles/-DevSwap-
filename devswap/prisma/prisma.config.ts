import { config } from 'dotenv'

// Load environment variables
config({ path: '../.env.local' })

console.log('DATABASE_URL:', process.env.DATABASE_URL)

const prismaConfig = {
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'mysql://root:@127.0.0.1:3306/devswap'
    }
  }
}

export default prismaConfig
