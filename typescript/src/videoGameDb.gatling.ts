import { simulation, scenario, atOnceUsers, global, getParameter, pause, jmesPath, csv, feed, rampUsers } from "@gatling.io/core";
import { http, status } from "@gatling.io/http";

export default simulation((setUp) => {
    // Load VU count from system properties
    // Reference: https://docs.gatling.io/guides/passing-parameters/
    const vu = parseInt(getParameter("vu", "5"));

    // Define HTTP configuration
    // Reference: https://docs.gatling.io/reference/script/protocols/http/protocol/
    const httpProtocol = http
        .baseUrl("https://videogamedb.uk/api/v2")
        .acceptHeader("application/json")
        .contentTypeHeader("application/json");

    // Feeder for test data
    const feeder = csv("videogames.csv").random();

    // Define scenario
    // Reference: https://docs.gatling.io/reference/script/core/scenario/
    const scn = scenario("Scenario").exec(
        http("Get all games").get("/videogame")
            .check(status().is(200))
            .check(jmesPath("[0].id").saveAs("firstGameId")), // Extract the ID of the first game in the list,
        pause(5),
        http("Get specific game").get("/videogame/#{firstGameId}")
            .check(status().is(200))
            .check(jmesPath("name").is("Resident Evil 4")),
        pause(2),
        http("Get non-existing game").get("/videogame/99999")
            .check(status().is(404)),
        pause(3),
        feed(feeder),
        http("Get game: #{gameName}").get("/videogame/#{gameId}")
            .check(status().is(200))
            .check(jmesPath("name").isEL("#{gameName}"))
    );

    // Define injection profile and execute the test
    // Reference: https://docs.gatling.io/reference/script/core/injection/
    setUp(scn.injectOpen(atOnceUsers(vu),
        rampUsers(10).during(10)))
        .protocols(httpProtocol);
});