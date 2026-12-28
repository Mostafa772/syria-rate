# Dollar rate for the shop app

About every 10 minutes, a small job asks [Exchanger](https://github.com/abo-haidar/SYRRates-API) for the Damascus dollar rate in new Syrian pounds and saves it in `rate.json`. The shop app reads that file.

The service key is stored as the repository secret `EXCHANGER_KEY`. Never write it in a file here.
